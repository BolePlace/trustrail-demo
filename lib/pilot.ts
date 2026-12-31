import {deterministicHash} from './rails';
import {AuditLogRecord,ClaimRecord,EvidenceRecord,EventRecord,PolicyRecord,SettlementRecord} from './records';
import {belongsToOrganization,AuthContext} from './rbac';
import {ACTIVE_RUN_MODE,RunMode} from './mode';

export type ClaimLifecycle='open'|'review'|'approved'|'rejected'|'paid';
export type SettlementLifecycle='pending'|'processing'|'paid'|'reversed';
export type TransitionResult<T extends string>={ok:boolean;from:T;to:T;changed:boolean;error?:{code:'invalid_transition'|'already_final';message:string}};
const claimTransitions:Record<ClaimLifecycle,ClaimLifecycle[]>={open:['review','rejected'],review:['approved','rejected'],approved:['paid','rejected'],rejected:[],paid:[]};
const settlementTransitions:Record<SettlementLifecycle,SettlementLifecycle[]>={pending:['processing','reversed'],processing:['paid','reversed'],paid:[],reversed:[]};
export function transitionClaim(from:ClaimLifecycle,to:ClaimLifecycle):TransitionResult<ClaimLifecycle>{if(from===to)return {ok:true,from,to,changed:false};if(claimTransitions[from]?.includes(to))return {ok:true,from,to,changed:true};return {ok:false,from,to,changed:false,error:{code:(from==='paid'||from==='rejected')?'already_final':'invalid_transition',message:`Claim transition ${from} → ${to} is not allowed`}}}
export function transitionSettlement(from:SettlementLifecycle,to:SettlementLifecycle):TransitionResult<SettlementLifecycle>{if(from===to)return {ok:true,from,to,changed:false};if(settlementTransitions[from]?.includes(to))return {ok:true,from,to,changed:true};return {ok:false,from,to,changed:false,error:{code:(from==='paid'||from==='reversed')?'already_final':'invalid_transition',message:`Settlement transition ${from} → ${to} is not allowed`}}}
export function transitionClaimWithAudit(claim:ClaimRecord,to:ClaimLifecycle,at='2026-01-01T00:00:00.000Z'):{claim:ClaimRecord;audit:AuditLogRecord;transition:TransitionResult<ClaimLifecycle>}{
  const transition=transitionClaim(claim.status as ClaimLifecycle,to);
  const audit:AuditLogRecord={id:`AUD-CLAIM-${claim.id}-${at}`,entityType:'Claim',entityId:claim.id,action:transition.ok?'claim_transition':'claim_transition_rejected',at,metadata:{from:claim.status,to,reason:transition.error?.code??'accepted'}};
  return {claim:transition.ok?{...claim,status:to}:claim,audit,transition};
}
export function settleClaimOnce(existing:SettlementRecord[],claimId:string,amount:number,at='2026-01-01T00:00:00.000Z'):{duplicate:boolean;settlement?:SettlementRecord;audit:AuditLogRecord}{
  const found=existing.find(item=>item.claimId===claimId);
  if(found)return {duplicate:true,audit:{id:`AUD-SET-${claimId}-${at}`,entityType:'Settlement',entityId:found.id,action:'settlement_duplicate_blocked',at,metadata:{claimId,reason:'already_exists'}}};
  const settlement:SettlementRecord={id:`SET-${claimId}`,claimId,amount,currency:'USDC',status:'simulated',settledAt:at};
  return {duplicate:false,settlement,audit:{id:`AUD-SET-${claimId}-${at}`,entityType:'Settlement',entityId:settlement.id,action:'settlement_created',at,metadata:{claimId,amount}}};
}

export type PilotRailRecord={entityType:'RiskEvent'|'EvidencePacket'|'PolicyRule'|'Claim'|'Settlement'|'AuditLog';id:string;organizationId?:string;status?:string;createdAt?:string;payload?:Record<string,unknown>};
export type PilotExport={schemaVersion:'trustrail.pilot-export.v1';exportedAt:string;mode:RunMode;organizationId:string;recordCount:number;contentDigest:string;records:PilotRailRecord[]};
const sensitive=/^(?:private[_-]?key|secret|token|api[_-]?key|authorization|mnemonic|seed|password|passphrase|cookie)$/i;
export function redactValue(value:unknown):unknown{if(Array.isArray(value))return value.map(redactValue);if(value&&typeof value==='object'){return Object.fromEntries(Object.entries(value as Record<string,unknown>).map(([k,v])=>[k,sensitive.test(k)?'[REDACTED]':redactValue(v)]))}return value}
export function visibleRecords(context:AuthContext,records:PilotRailRecord[]):PilotRailRecord[]{return records.filter(r=>belongsToOrganization(r,context)).map(r=>redactValue(r) as PilotRailRecord)}
export function createPilotExport(context:AuthContext,records:PilotRailRecord[],mode:RunMode=ACTIVE_RUN_MODE,now='2026-01-01T00:00:00.000Z'):PilotExport{const visible=visibleRecords(context,records);const body={schemaVersion:'trustrail.pilot-export.v1' as const,exportedAt:now,mode,organizationId:context.organization.id,records:visible};return {...body,recordCount:visible.length,contentDigest:deterministicHash(body)}}
export function exportJson(bundle:PilotExport):string{return JSON.stringify(bundle,null,2)}
export function exportCsv(bundle:PilotExport):string{const head='schema_version,exported_at,mode,organization_id,entity_type,id,status,created_at,payload_json';const rows=bundle.records.map(r=>[bundle.schemaVersion,bundle.exportedAt,bundle.mode,bundle.organizationId,r.entityType,r.id,r.status??'',r.createdAt??'',JSON.stringify(r.payload??{})].map(csvCell).join(','));return [head,...rows].join('\n')}
function csvCell(value:unknown):string{return `"${String(value??'').replaceAll('"','""')}"`}
export function buildPilotRecords(events:EventRecord[],evidence:EvidenceRecord[],policies:PolicyRecord[],claims:ClaimRecord[],settlements:SettlementRecord[],audits:AuditLogRecord[]):PilotRailRecord[]{return [...events.map(r=>({entityType:'RiskEvent' as const,id:r.id,organizationId:r.organizationId,status:r.status,createdAt:r.createdAt,payload:r.payload})),...evidence.map(r=>({entityType:'EvidencePacket' as const,id:r.id,organizationId:r.organizationId,status:r.requiresReview?'review':'verified',createdAt:r.generatedAt,payload:{hash:r.hash,consistency:r.consistency,freshness:r.freshness,ruleVersion:r.ruleVersion,sources:r.sources}})),...policies.map(r=>({entityType:'PolicyRule' as const,id:r.id,organizationId:r.organizationId,status:r.status,createdAt:r.createdAt,payload:{productId:r.productId,coverage:r.coverage,premium:r.premium}})),...claims.map(r=>({entityType:'Claim' as const,id:r.id,organizationId:r.organizationId,status:r.status,createdAt:r.createdAt,payload:{policyId:r.policyId,eventId:r.eventId,amount:r.amount,ruleVersion:r.ruleVersion}})),...settlements.map(r=>({entityType:'Settlement' as const,id:r.id,organizationId:r.organizationId,status:r.status,createdAt:r.settledAt,payload:{claimId:r.claimId,amount:r.amount,currency:r.currency}})),...audits.map(r=>({entityType:'AuditLog' as const,id:r.id,organizationId:r.organizationId,status:r.action,createdAt:r.at,payload:r.metadata}))]}
export type SourceHealth={source:string;status:string;freshness:string;consistency:string;signature:string;reviewRequired:boolean;origin:'simulated'|'external-ready'};
export function sourceHealth(evidence:EvidenceRecord[]):SourceHealth[]{return evidence.flatMap(packet=>packet.sources.map(source=>({source:source.name,status:source.status,freshness:packet.freshness,consistency:packet.consistency,signature:'simulation',reviewRequired:packet.requiresReview,origin:'simulated' as const}))).slice(0,12)}
