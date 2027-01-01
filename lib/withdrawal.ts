import {aggregateEvidence,deterministicHash,eventFingerprint,RiskEvent,EvidencePacket} from './rails';
import {EventRecord,EvidenceRecord,AuditLogRecord} from './records';
import {ingestEnvelopeBatch,RiskEventEnvelope,redactPayload,hasSensitiveField,MAX_PAYLOAD_BYTES} from './ingestion';
import {RepositoryScope,TrustRailRepository,RepositoryResult,CURRENT_RECORD_VERSION} from './persistence';

export const WITHDRAWAL_CONTRACT_VERSION='withdrawal-continuity.v1' as const;
export const WITHDRAWAL_REQUEST_KEY='trustrail-withdrawal-requests-v1';
export const WITHDRAWAL_STATUS_KEY='trustrail-withdrawal-status-events-v1';
export const WITHDRAWAL_EVENT_KIND='withdrawal_delay' as const;

export type WithdrawalStatus='initiated'|'processing'|'completed'|'timeout'|'source-conflict';
export type WithdrawalScenario='completed'|'timeout'|'source-conflict';
export type WithdrawalOutcome='not-triggered'|'triggered'|'review-required'|'excluded'|'invalid';
export type WithdrawalErrorCode=
  |'withdrawal.schema.invalid'
  |'withdrawal.window.invalid'
  |'withdrawal.threshold.not_met'
  |'withdrawal.scope.denied'
  |'withdrawal.duplicate.idempotency'
  |'withdrawal.freshness.stale'
  |'withdrawal.source.conflict'
  |'withdrawal.signature.invalid'
  |'withdrawal.exclusion.applies'
  |'withdrawal.payload.sensitive'
  |'withdrawal.payload.invalid';
export type WithdrawalError={code:WithdrawalErrorCode;message:string;field?:string};
export type WithdrawalResult<T>={ok:true;value:T}|{ok:false;errors:WithdrawalError[]};
export type WithdrawalExclusion='exchange-insolvency'|'principal-loss'|'unregistered-provider'|'planned-maintenance'|'customer-system-failure';
export type WithdrawalObservationWindow={startsAt:string;endsAt:string;timezone:'UTC';maxMinutes:number};

export type WithdrawalRequest={
  schemaVersion:'withdrawal-request.v1';
  id:string;
  organizationId:string;
  policyId?:string;
  providerId:string;
  asset:string;
  network:string;
  requestedAt:string;
  observationWindow:WithdrawalObservationWindow;
  delayThresholdMinutes:number;
  exclusions:WithdrawalExclusion[];
  idempotencyKey:string;
  simulationOnly:true;
};

export type WithdrawalStatusEvent={
  schemaVersion:'withdrawal-status-event.v1';
  eventId:string;
  requestId:string;
  organizationId:string;
  providerId:string;
  status:WithdrawalStatus;
  asset:string;
  network:string;
  observedAt:string;
  receivedAt:string;
  source:{id:string;name:string;kind:'simulated-provider'};
  delayMinutes:number;
  idempotencyKey:string;
  correlationId:string;
  signature:{algorithm:'simulation';keyId:string;value:string};
  simulationOnly:true;
};

export type WithdrawalEvidenceLink={
  evidencePacketId:string;
  eventId:string;
  fingerprint:string;
  hash:string;
  consistency:EvidencePacket['consistency'];
  freshness:EvidencePacket['freshness'];
  signature:'simulation'|'invalid';
  reviewRequired:boolean;
  ruleVersion:string;
};

export type WithdrawalDecision={
  outcome:WithdrawalOutcome;
  reason:string;
  delayMinutes:number;
  thresholdMinutes:number;
  ruleVersion:string;
  evidence:WithdrawalEvidenceLink;
};

export type WithdrawalReplay={
  request:WithdrawalRequest;
  events:WithdrawalStatusEvent[];
  finalEvents:WithdrawalStatusEvent[];
  riskEvent?:RiskEvent;
  evidence?:EvidencePacket;
  decision:WithdrawalDecision;
  duplicate:boolean;
};

export type WithdrawalProviderAdapter={
  id:string;
  name:string;
  contractVersion:typeof WITHDRAWAL_CONTRACT_VERSION;
  replay:(request:WithdrawalRequest,scenario:WithdrawalScenario,at?:string)=>WithdrawalStatusEvent[];
};

const sourceNames=['provider-status','chain-observer','custody-monitor'] as const;
const statuses:WithdrawalStatus[]=['initiated','processing'];
const iso=(value:string)=>{const time=new Date(value).getTime();return Number.isFinite(time)?new Date(time).toISOString():''};
const minutesBetween=(from:string,to:string)=>Math.max(0,Math.floor((new Date(to).getTime()-new Date(from).getTime())/60000));
const genericError=(code:WithdrawalErrorCode,message:string,field?:string):WithdrawalResult<never>=>({ok:false,errors:[{code,message,field}]});

export function validateWithdrawalRequest(input:unknown):WithdrawalResult<WithdrawalRequest>{
  const request=(input&&typeof input==='object'?input:null) as Partial<WithdrawalRequest>|null;
  if(!request)return genericError('withdrawal.schema.invalid','Withdrawal request must be an object','request');
  const errors:WithdrawalError[]=[];
  if(request.schemaVersion!=='withdrawal-request.v1')errors.push({code:'withdrawal.schema.invalid',message:'Unsupported withdrawal request schema',field:'schemaVersion'});
  for(const field of ['id','organizationId','providerId','asset','network','requestedAt','idempotencyKey'] as const){if(!request[field])errors.push({code:'withdrawal.schema.invalid',message:`${field} is required`,field})}
  const window=request.observationWindow;
  if(!window||window.timezone!=='UTC'||!iso(window.startsAt)||!iso(window.endsAt)||new Date(window.endsAt).getTime()<new Date(window.startsAt).getTime()||window.maxMinutes<=0)errors.push({code:'withdrawal.window.invalid',message:'Observation window must be ordered, UTC and positive','field':'observationWindow'});
  if(!Number.isFinite(request.delayThresholdMinutes)||Number(request.delayThresholdMinutes)<=0)errors.push({code:'withdrawal.schema.invalid',message:'Delay threshold must be positive','field':'delayThresholdMinutes'});
  if(!Array.isArray(request.exclusions))errors.push({code:'withdrawal.schema.invalid',message:'Exclusions must be an array','field':'exclusions'});
  if(request.simulationOnly!==true)errors.push({code:'withdrawal.schema.invalid',message:'Only simulation requests are accepted in Beta','field':'simulationOnly'});
  return errors.length?{ok:false,errors}:{ok:true,value:request as WithdrawalRequest};
}

export function validateWithdrawalStatusEvent(input:unknown,request?:WithdrawalRequest):WithdrawalResult<WithdrawalStatusEvent>{
  const event=(input&&typeof input==='object'?input:null) as Partial<WithdrawalStatusEvent>|null;
  if(!event)return genericError('withdrawal.schema.invalid','Withdrawal status event must be an object','event');
  const errors:WithdrawalError[]=[];
  if(event.schemaVersion!=='withdrawal-status-event.v1')errors.push({code:'withdrawal.schema.invalid',message:'Unsupported withdrawal status schema','field':'schemaVersion'});
  for(const field of ['eventId','requestId','organizationId','providerId','asset','network','observedAt','receivedAt','idempotencyKey','correlationId'] as const){if(!event[field])errors.push({code:'withdrawal.schema.invalid',message:`${field} is required`,field})}
  if(!['initiated','processing','completed','timeout','source-conflict'].includes(event.status as string))errors.push({code:'withdrawal.schema.invalid',message:'Unsupported withdrawal status','field':'status'});
  if(!event.source?.id||event.source.kind!=='simulated-provider')errors.push({code:'withdrawal.schema.invalid',message:'Simulated source identity is required','field':'source'});
  if(!Number.isFinite(event.delayMinutes)||Number(event.delayMinutes)<0)errors.push({code:'withdrawal.payload.invalid',message:'Delay minutes must be non-negative','field':'delayMinutes'});
  if(typeof event.observedAt!=='string'||typeof event.receivedAt!=='string'||!iso(event.observedAt)||!iso(event.receivedAt))errors.push({code:'withdrawal.schema.invalid',message:'Observed and received timestamps must be valid ISO timestamps','field':'observedAt'});
  if(event.signature?.algorithm!=='simulation'||!event.signature.value)errors.push({code:'withdrawal.signature.invalid',message:'Simulation signature is missing','field':'signature'});
  if(event.simulationOnly!==true)errors.push({code:'withdrawal.schema.invalid',message:'Only simulation events are accepted in Beta','field':'simulationOnly'});
  if(hasSensitiveField(event))errors.push({code:'withdrawal.payload.sensitive',message:'Sensitive fields are not accepted in withdrawal events','field':'event'});
  if(request&&(event.requestId!==request.id||event.organizationId!==request.organizationId||event.providerId!==request.providerId||event.asset!==request.asset||event.network!==request.network))errors.push({code:'withdrawal.scope.denied',message:'Event does not belong to the withdrawal request scope','field':'organizationId'});
  return errors.length?{ok:false,errors}:{ok:true,value:event as WithdrawalStatusEvent};
}

function statusPayload(event:WithdrawalStatusEvent):Record<string,string|number|boolean>{return {status:event.status,delayMinutes:event.delayMinutes,asset:event.asset,network:event.network,requestId:event.requestId}}
function toEnvelope(event:WithdrawalStatusEvent):RiskEventEnvelope{return {schemaVersion:'risk-event-envelope.v1',eventId:event.eventId,idempotencyKey:event.idempotencyKey,correlationId:event.correlationId,adapterId:'withdrawal-continuity-sandbox',productId:'withdrawal',kind:'withdrawal_delay',source:{id:event.source.id,name:event.source.name,kind:'simulated-monitor'},observedAt:event.observedAt,receivedAt:event.receivedAt,freshness:{maxAgeSeconds:300,ageSeconds:Math.max(0,Math.floor((new Date(event.receivedAt).getTime()-new Date(event.observedAt).getTime())/1000)),status:'fresh'},payload:statusPayload(event),signature:event.signature,checksum:deterministicHash({eventId:event.eventId,payload:statusPayload(event)}),ruleVersion:'withdrawal-v1',simulationOnly:true}}
function finalEvents(events:WithdrawalStatusEvent[]):WithdrawalStatusEvent[]{const latest=new Map<string,WithdrawalStatusEvent>();for(const event of events){const previous=latest.get(event.source.id);if(!previous||new Date(event.observedAt).getTime()>=new Date(previous.observedAt).getTime())latest.set(event.source.id,event)}return Array.from(latest.values())}

export function withdrawalFingerprint(request:WithdrawalRequest,events:WithdrawalStatusEvent[]):string{return eventFingerprint('withdrawal',WITHDRAWAL_EVENT_KIND,{requestId:request.id,statuses:events.map(e=>e.status).sort().join(','),delayMinutes:Math.max(...events.map(e=>e.delayMinutes),0),asset:request.asset,network:request.network})}

function evidenceLink(evidence:EvidencePacket,signature:'simulation'|'invalid'='simulation'):WithdrawalEvidenceLink{return {evidencePacketId:evidence.id,eventId:evidence.eventId,fingerprint:evidence.fingerprint,hash:evidence.hash,consistency:evidence.consistency,freshness:evidence.freshness,signature,reviewRequired:evidence.requiresReview,ruleVersion:evidence.ruleVersion}}

export function evaluateWithdrawal(request:WithdrawalRequest,events:WithdrawalStatusEvent[],now?:string):WithdrawalResult<WithdrawalDecision>{
  const validRequest=validateWithdrawalRequest(request);if(!validRequest.ok)return validRequest;
  if(!events.length)return genericError('withdrawal.schema.invalid','At least one status event is required','events');
  const validEvents=events.map(event=>validateWithdrawalStatusEvent(event,request));
  const invalid=validEvents.filter(result=>!result.ok).flatMap(result=>result.ok?[]:result.errors);if(invalid.length)return {ok:false,errors:invalid};
  const normalized=validEvents.map(result=>result.ok?result.value:null).filter(Boolean) as WithdrawalStatusEvent[];
  const current=finalEvents(normalized);
  const envelopes=current.map(toEnvelope);
  const evidenceNow=now??current.reduce((latest,event)=>event.receivedAt>latest?event.receivedAt:latest,current[0]?.receivedAt??request.requestedAt);
  const ingestion=ingestEnvelopeBatch(envelopes,[],[],evidenceNow);
  let evidence=ingestion.evidence;
  let riskEvent=ingestion.event;
  if(!evidence||!riskEvent){
    const first=current[0];
    if(!first)return genericError('withdrawal.schema.invalid','Evidence could not be created from status events','events');
    riskEvent={id:first.eventId,productId:'withdrawal',kind:WITHDRAWAL_EVENT_KIND,occurredAt:first.observedAt,status:'verified',fingerprint:eventFingerprint('withdrawal',WITHDRAWAL_EVENT_KIND,statusPayload(first)),payload:redactPayload(statusPayload(first))};
    evidence=aggregateEvidence(riskEvent,current.map(event=>({id:event.source.id,name:event.source.name,kind:'simulated',observedAt:event.observedAt,latencyMs:Math.max(0,new Date(event.receivedAt).getTime()-new Date(event.observedAt).getTime()),normalizedValue:`${event.status}:${event.delayMinutes}m-delay`,confidence:.96,status:'healthy' as const})),evidenceNow);
  }
  const delayMinutes=Math.max(...current.map(event=>event.delayMinutes),0);
  const latestStatus=current[0]?.status;
  const outsideWindow=current.some(event=>new Date(event.observedAt).getTime()<new Date(request.observationWindow.startsAt).getTime()||new Date(event.observedAt).getTime()>new Date(request.observationWindow.endsAt).getTime());
  let outcome:WithdrawalOutcome='not-triggered';let reason='Withdrawal completed before the delay threshold.';
  if(outsideWindow){outcome='review-required';reason='One or more observations are outside the configured UTC window.'}
  else if(evidence.freshness!=='fresh'){outcome='review-required';reason='Evidence is stale and requires human review.'}
  else if(evidence.consistency!=='consistent'||current.some(event=>event.status==='source-conflict')){outcome='review-required';reason='Sources disagree on the withdrawal status.'}
  else if(request.exclusions.some(exclusion=>exclusion==='unregistered-provider')&&request.providerId==='unregistered-provider'){outcome='excluded';reason='The provider is excluded from this product.'}
  else if(latestStatus==='timeout'&&delayMinutes>=request.delayThresholdMinutes){outcome='triggered';reason='Withdrawal exceeded the configured delay threshold.'}
  else if(latestStatus==='completed'&&delayMinutes<request.delayThresholdMinutes){outcome='not-triggered';reason='Withdrawal completed before the delay threshold.'}
  else if(latestStatus!=='completed'&&latestStatus!=='timeout'){outcome='review-required';reason='Withdrawal is still in progress.'}
  return {ok:true,value:{outcome,reason,delayMinutes,thresholdMinutes:request.delayThresholdMinutes,ruleVersion:'withdrawal-v1',evidence:evidenceLink(evidence)}};
}

function eventFor(request:WithdrawalRequest,status:WithdrawalStatus,sourceIndex:number,observedAt:string,delayMinutes:number):WithdrawalStatusEvent{const sourceId=`withdrawal-${sourceNames[sourceIndex]}`;const payload={status,delayMinutes,asset:request.asset,network:request.network,requestId:request.id};const fingerprint=deterministicHash({requestId:request.id,status,sourceId,observedAt,payload});return {schemaVersion:'withdrawal-status-event.v1',eventId:`WDEVT-${request.id}-${status}`,requestId:request.id,organizationId:request.organizationId,providerId:request.providerId,status,asset:request.asset,network:request.network,observedAt,receivedAt:new Date(new Date(observedAt).getTime()+1000+sourceIndex*250).toISOString(),source:{id:sourceId,name:sourceNames[sourceIndex],kind:'simulated-provider'},delayMinutes,idempotencyKey:`${request.id}:${status}:${sourceId}`,correlationId:`corr-${request.id}`,signature:{algorithm:'simulation',keyId:`withdrawal-sandbox-${request.providerId}`,value:`sig-${fingerprint}`},simulationOnly:true}}

export function createWithdrawalRequest(overrides:Partial<WithdrawalRequest>={ }):WithdrawalRequest{const requestedAt=overrides.requestedAt??'2026-01-01T10:00:00Z';return {schemaVersion:'withdrawal-request.v1',id:overrides.id??'WDR-001',organizationId:overrides.organizationId??'demo-org',providerId:overrides.providerId??'demo-exchange',asset:overrides.asset??'USDC',network:overrides.network??'Arbitrum',requestedAt,observationWindow:overrides.observationWindow??{startsAt:requestedAt,endsAt:new Date(new Date(requestedAt).getTime()+60*60000).toISOString(),timezone:'UTC',maxMinutes:60},delayThresholdMinutes:overrides.delayThresholdMinutes??30,exclusions:overrides.exclusions??['exchange-insolvency','principal-loss','unregistered-provider'],idempotencyKey:overrides.idempotencyKey??`withdrawal:${overrides.id??'WDR-001'}`,simulationOnly:true}}

export function createWithdrawalReplayFixture(scenario:WithdrawalScenario,request=createWithdrawalRequest(),at=request.requestedAt):WithdrawalReplay{const delays:Record<WithdrawalScenario,number>={completed:12,timeout:45,'source-conflict':45};const stages:WithdrawalStatus[]=[...statuses,scenario==='completed'?'completed':scenario==='timeout'?'timeout':'timeout'];const events:WithdrawalStatusEvent[]=[];for(const status of stages){const delay=status==='initiated'?0:status==='processing'?5:delays[scenario];const observedAt=new Date(new Date(at).getTime()+(status==='initiated'?0:status==='processing'?5:delays[scenario])*60000).toISOString();for(let source=0;source<3;source++){const sourceStatus=scenario==='source-conflict'&&status==='timeout'&&source===1?'completed':status;events.push(eventFor(request,sourceStatus,source,observedAt,delay))}}const finals=finalEvents(events);const decision=evaluateWithdrawal(request,finals);if(!decision.ok)return {request,events,finalEvents:finals,decision:{outcome:'invalid',reason:decision.errors[0].message,delayMinutes:0,thresholdMinutes:request.delayThresholdMinutes,ruleVersion:'withdrawal-v1',evidence:{evidencePacketId:'',eventId:'',fingerprint:'',hash:'',consistency:'insufficient',freshness:'stale',signature:'invalid',reviewRequired:true,ruleVersion:'withdrawal-v1'}},duplicate:false};const evidenceNow=finals.reduce((latest,event)=>event.receivedAt>latest?event.receivedAt:latest,finals[0]?.receivedAt??request.requestedAt);const envelopes=finals.map(toEnvelope);const ingestion=ingestEnvelopeBatch(envelopes,[],[],evidenceNow);return {request,events,finalEvents:finals,riskEvent:ingestion.event,evidence:ingestion.evidence,decision:decision.value,duplicate:false}}

export function createWithdrawalReplayFromEvents(request:WithdrawalRequest,events:WithdrawalStatusEvent[]):WithdrawalReplay{const finals=finalEvents(events);const decision=evaluateWithdrawal(request,finals);if(!decision.ok)return {request,events,finalEvents:finals,decision:{outcome:'invalid',reason:decision.errors[0].message,delayMinutes:0,thresholdMinutes:request.delayThresholdMinutes,ruleVersion:'withdrawal-v1',evidence:{evidencePacketId:'',eventId:'',fingerprint:'',hash:'',consistency:'insufficient',freshness:'stale',signature:'invalid',reviewRequired:true,ruleVersion:'withdrawal-v1'}},duplicate:false};const evidenceNow=finals.reduce((latest,event)=>event.receivedAt>latest?event.receivedAt:latest,finals[0]?.receivedAt??request.requestedAt);const ingestion=ingestEnvelopeBatch(finals.map(toEnvelope),[],[],evidenceNow);return {request,events,finalEvents:finals,riskEvent:ingestion.event,evidence:ingestion.evidence,decision:decision.value,duplicate:false}}

export const withdrawalSandboxAdapter:WithdrawalProviderAdapter={id:'withdrawal-continuity-sandbox',name:'Withdrawal Continuity local sandbox',contractVersion:WITHDRAWAL_CONTRACT_VERSION,replay:(request,scenario,at)=>createWithdrawalReplayFixture(scenario,request,at).events};

export function persistWithdrawalReplay(repository:TrustRailRepository,scope:RepositoryScope,replay:WithdrawalReplay):WithdrawalResult<{eventId?:string;evidenceId?:string;statusCount:number;duplicate:boolean}>{if(scope.organizationId!==replay.request.organizationId)return genericError('withdrawal.scope.denied','Withdrawal request is outside the current organization scope','organizationId');const requestValidation=validateWithdrawalRequest(replay.request);if(!requestValidation.ok)return requestValidation;for(const event of replay.events){const validation=validateWithdrawalStatusEvent(event,replay.request);if(!validation.ok)return {ok:false,errors:validation.errors};if(hasSensitiveField(event))return genericError('withdrawal.payload.sensitive','Sensitive fields are not accepted in withdrawal events','event');if(JSON.stringify(event).length>MAX_PAYLOAD_BYTES)return genericError('withdrawal.payload.invalid','Withdrawal event exceeds the maximum accepted size','event')}const existing=repository.readScoped<WithdrawalStatusEvent>(WITHDRAWAL_STATUS_KEY,scope);if(!existing.ok)return genericError('withdrawal.scope.denied',existing.error.message);const known=new Set(existing.value.map(event=>event.idempotencyKey));const fresh=replay.events.filter(event=>!known.has(event.idempotencyKey));if(!fresh.length)return {ok:true,value:{statusCount:0,duplicate:true}};for(const event of fresh){const appended=repository.appendScoped(WITHDRAWAL_STATUS_KEY,{...redactPayload(event),recordVersion:CURRENT_RECORD_VERSION},scope,event.idempotencyKey);if(!appended.ok){if(appended.error.code==='duplicate.idempotency')continue;return genericError('withdrawal.duplicate.idempotency',appended.error.message)}}if(replay.riskEvent){const eventRecord:EventRecord={...{id:replay.riskEvent.id,productId:replay.riskEvent.productId,kind:replay.riskEvent.kind,status:replay.riskEvent.status,createdAt:replay.riskEvent.occurredAt,payload:redactPayload(replay.riskEvent.payload),fingerprint:replay.riskEvent.fingerprint},organizationId:scope.organizationId};const storedEvent=repository.appendScoped('trustrail-events-v1',eventRecord,scope,`withdrawal:event:${replay.riskEvent.fingerprint}`);if(!storedEvent.ok&&storedEvent.error.code!=='duplicate.idempotency')return genericError('withdrawal.duplicate.idempotency',storedEvent.error.message)}if(replay.evidence){const evidenceRecord:EvidenceRecord={...replay.evidence,organizationId:scope.organizationId};const storedEvidence=repository.appendScoped('trustrail-evidence-v1',evidenceRecord,scope,`withdrawal:evidence:${replay.evidence.fingerprint}`);if(!storedEvidence.ok&&storedEvidence.error.code!=='duplicate.idempotency')return genericError('withdrawal.duplicate.idempotency',storedEvidence.error.message)}const audit:AuditLogRecord={id:`AUD-WITHDRAWAL-${replay.request.id}-${deterministicHash(replay.decision)}`,entityType:'WithdrawalReplay',entityId:replay.request.id,action:'withdrawal.replay.ingested',at:replay.request.requestedAt,metadata:{outcome:replay.decision.outcome,reviewRequired:replay.decision.evidence.reviewRequired,statusCount:fresh.length}};repository.appendAudit(audit,scope);return {ok:true,value:{eventId:replay.riskEvent?.id,evidenceId:replay.evidence?.id,statusCount:fresh.length,duplicate:false}}}
