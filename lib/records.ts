export type EventRecord={organizationId?:string;id:string;productId:string;kind:string;status:'detected'|'verifying'|'verified'|'paid';createdAt:string;payload:Record<string,string|number|boolean>;fingerprint?:string};
export type PolicyRecord={organizationId?:string;id:string;productId:string;holder:string;coverage:number;premium:number;days:number;status:'active'|'triggered'|'paid';createdAt:string};
export type ClaimRecord={organizationId?:string;id:string;policyId:string;eventId:string;status:'open'|'review'|'verifying'|'approved'|'paid'|'rejected';amount:number;createdAt:string;ruleVersion?:string};
export type EvidenceSourceStatus='healthy'|'stale'|'conflicted'|'unavailable';
export type EvidenceConsistency='consistent'|'conflicted'|'insufficient';
export type EvidenceFreshness='fresh'|'stale';
export type EvidenceSourceRecord={id:string;name:string;kind:string;status:EvidenceSourceStatus;observedAt:string;latencyMs:number;normalizedValue:string;confidence:number};
export type EvidenceRecord={organizationId?:string;id:string;eventId:string;source?:string;observedAt?:string;hash:string;confidence:number;verified:boolean;fingerprint:string;ruleVersion:string;sources:EvidenceSourceRecord[];consistency:EvidenceConsistency;freshness:EvidenceFreshness;requiresReview:boolean;simulationOnly:true;generatedAt:string};
export type SettlementRecord={organizationId?:string;id:string;claimId:string;amount:number;currency:'USDC';status:'simulated';settledAt:string};
export type AuditLogRecord={organizationId?:string;id:string;entityType:string;entityId:string;action:string;at:string;metadata:Record<string,string|number|boolean>};
export const RECORD_KEYS={events:'trustrail-events-v1',policies:'trustrail-policies-v1',claims:'trustrail-claims-v1',evidence:'trustrail-evidence-v1',settlements:'trustrail-settlements-v1',audits:'trustrail-audits-v1'} as const;
export function readRecords<T>(key:string,storage?:Pick<Storage,'getItem'>,fallback:T[]=[]):T[]{
  if(!storage)return fallback;
  try{
    const raw=storage.getItem(key);
    if(!raw)return fallback;
    const parsed:unknown=JSON.parse(raw);
    return Array.isArray(parsed)?parsed as T[]:fallback;
  }catch{return fallback}
}
function writeRecords<T>(key:string,rows:T[],storage?:Pick<Storage,'setItem'>):void{try{storage?.setItem(key,JSON.stringify(rows))}catch{/* Storage can be unavailable or quota-limited in a browser. */}}
export function appendRecord<T>(key:string,record:T,storage?:Pick<Storage,'getItem'|'setItem'>):T[]{const rows=readRecords<T>(key,storage);const next=[record,...rows];writeRecords(key,next,storage);return next}
export function updateRecord<T extends {id:string}>(key:string,id:string,patch:Partial<T>,storage?:Pick<Storage,'getItem'|'setItem'>):T[]{const rows=readRecords<T>(key,storage);const next=rows.map(row=>row.id===id?{...row,...patch}:row);writeRecords(key,next,storage);return next}

