import {aggregateEvidence,deterministicHash,evidenceFixture,eventFingerprint,ruleFor,RiskEvent} from './rails';
import {EvidenceRecord} from './records';
import {EvidencePacket} from './rails';

export type AdapterProduct='withdrawal'|'sequencer'|'slashing';
export type FreshnessStatus='fresh'|'stale';
export type RiskEventEnvelope={
  schemaVersion:'risk-event-envelope.v1';
  eventId:string;
  idempotencyKey:string;
  correlationId:string;
  adapterId:string;
  productId:AdapterProduct;
  kind:'withdrawal_delay'|'sequencer_outage'|'validator_slashing';
  source:{id:string;name:string;kind:'simulated-monitor'};
  observedAt:string;
  receivedAt:string;
  freshness:{maxAgeSeconds:number;ageSeconds:number;status:FreshnessStatus};
  payload:Record<string,string|number|boolean>;
  signature:{algorithm:'simulation';keyId:string;value:string};
  checksum:string;
  ruleVersion:string;
  simulationOnly:true;
};
export type ValidationIssue={code:'schema.invalid'|'payload.invalid'|'source.invalid'|'freshness.stale'|'signature.invalid';field:string;message:string};
export const MAX_PAYLOAD_BYTES=16_384;
const SENSITIVE_FIELD=/^(?:private[_-]?key|secret|token|api[_-]?key|authorization|mnemonic|seed|password|passphrase|cookie)$/i;
export function hasSensitiveField(value:unknown):boolean{
  if(!value||typeof value!=='object')return false;
  return Object.entries(value as Record<string,unknown>).some(([key,nested])=>SENSITIVE_FIELD.test(key)||hasSensitiveField(nested));
}
export function redactPayload<T>(value:T):T{
  if(Array.isArray(value))return value.map(item=>redactPayload(item)) as T;
  if(value&&typeof value==='object'){
    const out:Record<string,unknown>={};
    for(const [key,nested] of Object.entries(value as Record<string,unknown>))out[key]=SENSITIVE_FIELD.test(key)?'[REDACTED]':redactPayload(nested);
    return out as T;
  }
  return value;
}
function payloadBytes(payload:unknown):number{try{return new TextEncoder().encode(JSON.stringify(payload)).length}catch{return MAX_PAYLOAD_BYTES+1}}
export type ValidationResult={valid:boolean;errors:ValidationIssue[];fingerprint:string;idempotencyKey:string};
export type IngestionResult={validation:ValidationResult;duplicate:boolean;event?:RiskEvent;evidence?:EvidencePacket;relation?:{eventId:string;evidenceId:string;correlationId:string}};
export type SourceAdapter={id:string;productId:AdapterProduct;name:string;replay:(at?:string)=>RiskEventEnvelope[]};

const productKind:Record<AdapterProduct,RiskEventEnvelope['kind']>={withdrawal:'withdrawal_delay',sequencer:'sequencer_outage',slashing:'validator_slashing'};
const payloadFor=(productId:AdapterProduct):Record<string,string|number|boolean>=>productId==='withdrawal'?{durationMinutes:45,asset:'USDC',network:'Arbitrum'}:productId==='sequencer'?{durationMinutes:30,network:'Arbitrum',component:'sequencer'}:{attributable:true,validator:'sim-validator-01',network:'Ethereum'};
const sourceNames:Record<AdapterProduct,string[]>={withdrawal:['Exchange status API','Chain observer','Custody monitor'],sequencer:['Sequencer health','Block observer','RPC quorum'],slashing:['Validator client','Beacon observer','Slashing registry']};

export function envelopeFingerprint(envelope:Pick<RiskEventEnvelope,'productId'|'kind'|'payload'>):string{return eventFingerprint(envelope.productId,envelope.kind,envelope.payload)}
export function createEnvelope(productId:AdapterProduct,sourceIndex=0,at=new Date('2026-01-01T10:00:00Z').toISOString()):RiskEventEnvelope{
  const kind=productKind[productId];
  const payload=payloadFor(productId);
  const fingerprint=envelopeFingerprint({productId,kind,payload});
  const sourceId=`${productId}-source-${sourceIndex+1}`;
  const receivedAt=new Date(new Date(at).getTime()+1000+sourceIndex*250).toISOString();
  return {schemaVersion:'risk-event-envelope.v1',eventId:`EVT-ADAPTER-${productId}-001`,idempotencyKey:`${productId}:${fingerprint}`,correlationId:`corr-${productId}-001`,adapterId:`adapter-${productId}-sim`,productId,kind,source:{id:sourceId,name:sourceNames[productId][sourceIndex]??sourceNames[productId][0],kind:'simulated-monitor'},observedAt:at,receivedAt,freshness:{maxAgeSeconds:300,ageSeconds:1,status:'fresh'},payload,signature:{algorithm:'simulation',keyId:`sim-key-${productId}`,value:`sig-${fingerprint}`},checksum:deterministicHash({sourceId,observedAt:at,payload}),ruleVersion:ruleFor(productId).version,simulationOnly:true};
}
export function createSourceAdapter(productId:AdapterProduct):SourceAdapter{return {id:`adapter-${productId}-sim`,productId,name:`${productId} simulated source adapter`,replay:(at)=>sourceNames[productId].map((_,index)=>createEnvelope(productId,index,at))}}
export const sourceAdapters:Record<AdapterProduct,SourceAdapter>={withdrawal:createSourceAdapter('withdrawal'),sequencer:createSourceAdapter('sequencer'),slashing:createSourceAdapter('slashing')};

export function validateEnvelope(input:unknown,now?:string):ValidationResult{
  const errors:ValidationIssue[]=[];
  const envelope=(input&&typeof input==='object'?input:null) as Partial<RiskEventEnvelope>|null;
  if(!envelope){return {valid:false,errors:[{code:'schema.invalid',field:'envelope',message:'Envelope must be an object'}],fingerprint:'',idempotencyKey:''};}
  const payload=(envelope.payload&&typeof envelope.payload==='object'?envelope.payload:{}) as Record<string,string|number|boolean>;
  if(envelope.schemaVersion!=='risk-event-envelope.v1')errors.push({code:'schema.invalid',field:'schemaVersion',message:'Unsupported envelope schema'});
  if(!envelope.eventId||!envelope.idempotencyKey||!envelope.correlationId)errors.push({code:'schema.invalid',field:'identity',message:'eventId, idempotencyKey and correlationId are required'});
  if(!['withdrawal','sequencer','slashing'].includes(envelope.productId as string))errors.push({code:'schema.invalid',field:'productId',message:'Unsupported product'});
  if(envelope.kind!==productKind[envelope.productId as AdapterProduct])errors.push({code:'schema.invalid',field:'kind',message:'Event kind does not match product'});
  if(envelope.simulationOnly!==true)errors.push({code:'schema.invalid',field:'simulationOnly',message:'Only simulation envelopes are accepted in Beta'});
  if(!envelope.source?.id||envelope.source.kind!=='simulated-monitor')errors.push({code:'source.invalid',field:'source',message:'Source identity is incomplete'});
  if(envelope.productId==='withdrawal'&&Number(payload.durationMinutes)<0)errors.push({code:'payload.invalid',field:'payload.durationMinutes',message:'Duration must be non-negative'});
  if(envelope.productId==='sequencer'&&Number(payload.durationMinutes)<0)errors.push({code:'payload.invalid',field:'payload.durationMinutes',message:'Duration must be non-negative'});
  if(envelope.productId==='slashing'&&typeof payload.attributable!=='boolean')errors.push({code:'payload.invalid',field:'payload.attributable',message:'Slashing requires boolean attributable'});
  if(payloadBytes(payload)>MAX_PAYLOAD_BYTES)errors.push({code:'payload.invalid',field:'payload',message:'Payload exceeds the maximum accepted size'});
  if(hasSensitiveField(payload))errors.push({code:'payload.invalid',field:'payload',message:'Sensitive fields are not accepted in simulation payloads'});
  const observedAt=typeof envelope.observedAt==='string'?envelope.observedAt:'';
  const receivedAt=typeof envelope.receivedAt==='string'?envelope.receivedAt:'';
  const maxAgeSeconds=typeof envelope.freshness?.maxAgeSeconds==='number'?envelope.freshness.maxAgeSeconds:0;
  const current=now??receivedAt;
  const ageSeconds=observedAt&&current?Math.max(0,Math.floor((new Date(current).getTime()-new Date(observedAt).getTime())/1000)):0;
  if(!observedAt||!receivedAt||!Number.isFinite(ageSeconds)||ageSeconds>maxAgeSeconds)errors.push({code:'freshness.stale',field:'observedAt',message:'Source observation is older than the freshness window'});
  if(envelope.signature?.algorithm!=='simulation'||!envelope.signature?.value)errors.push({code:'signature.invalid',field:'signature',message:'Simulation signature is missing'});
  const fingerprint=envelope.productId&&envelope.kind?envelopeFingerprint({productId:envelope.productId,kind:envelope.kind,payload} as RiskEventEnvelope):'';
  return {valid:errors.length===0,errors,fingerprint,idempotencyKey:envelope.idempotencyKey??''};
}

export function envelopeToRiskEvent(envelope:RiskEventEnvelope):RiskEvent{return {id:envelope.eventId,productId:envelope.productId,kind:envelope.kind,occurredAt:envelope.observedAt,status:'verified',fingerprint:envelopeFingerprint(envelope),payload:redactPayload(envelope.payload)}}
export function ingestEnvelopeBatch(envelopes:RiskEventEnvelope[],existingEvents:RiskEvent[]=[],existingEvidence:EvidencePacket[]=[],now=envelopes[0]?.receivedAt):IngestionResult{
  const first=envelopes[0];
  if(!first)return {validation:{valid:false,errors:[{code:'schema.invalid',field:'envelope',message:'At least one envelope is required'}],fingerprint:'',idempotencyKey:''},duplicate:false};
  const validation=validateEnvelope(first,now);
  const duplicate=existingEvents.some(event=>event.fingerprint===validation.fingerprint)||existingEvidence.some(packet=>packet.fingerprint===validation.fingerprint);
  if(!validation.valid||duplicate)return {validation,duplicate};
  const event=envelopeToRiskEvent(first);
  const observations=envelopes.map(envelope=>({id:envelope.source.id,name:envelope.source.name,kind:'simulated',observedAt:envelope.observedAt,latencyMs:Math.max(0,new Date(envelope.receivedAt).getTime()-new Date(envelope.observedAt).getTime()),normalizedValue:envelope.productId==='withdrawal'?`${String(envelope.payload.status??'delay')}:${envelope.payload.durationMinutes}m-delay`:envelope.productId==='sequencer'?`${envelope.payload.durationMinutes}m-outage`:Boolean(envelope.payload.attributable)?'attributable-slashing':'no-slashing',confidence:.96,status:'healthy' as const}));
  const evidence=aggregateEvidence(event,observations,now);
  return {validation,duplicate,event,evidence,relation:{eventId:event.id,evidenceId:evidence.id,correlationId:first.correlationId}};
}
