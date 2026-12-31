import {getActiveRule} from './domain';
import {EventRecord,PolicyRecord,ClaimRecord} from './records';
export type RiskEvent={id:string;productId:string;kind:string;occurredAt:string;status:'detected'|'verifying'|'verified'|'paid';fingerprint:string;payload:Record<string,string|number|boolean>};
export type EvidencePacket={id:string;eventId:string;source:string;observedAt:string;hash:string;confidence:number;verified:boolean};
export type PolicyRule={productId:string;version:string;threshold:number;windowMinutes:number;payoutRate:number};
export type Claim={id:string;policyId:string;eventId:string;status:'open'|'verifying'|'paid'|'rejected';amount:number;ruleVersion:string;createdAt:string};
export type Settlement={id:string;claimId:string;amount:number;currency:'USDC';status:'simulated';settledAt:string};
export type AuditLog={id:string;entityType:string;entityId:string;action:string;at:string;metadata:Record<string,string|number|boolean>};
export function eventFingerprint(productId:string,kind:string,payload:Record<string,string|number|boolean>){return `${productId}:${kind}:${JSON.stringify(payload,Object.keys(payload).sort())}`}
export function isDuplicateEvent(events:RiskEvent[],fingerprint:string){return events.some(e=>e.fingerprint===fingerprint)}
export function canCreateClaim(claims:Claim[],policyId:string,eventId:string){return !claims.some(c=>c.policyId===policyId&&c.eventId===eventId)}
export function ruleFor(productId:string):PolicyRule{const r=getActiveRule(productId);return {productId,version:r.version,threshold:r.threshold,windowMinutes:r.windowMinutes,payoutRate:r.payoutRate}}
export function evaluateEvent(event:RiskEvent){const rule=ruleFor(event.productId);const duration=Number(event.payload.durationMinutes??0);const meets=rule.windowMinutes===0?Boolean(event.payload.attributable):duration>=rule.windowMinutes;return {meets,ruleVersion:rule.version,payoutRate:rule.payoutRate,reason:meets?'trigger conditions satisfied':'trigger threshold not reached'} }
export function buildClaim(policy:PolicyRecord,event:RiskEvent):Claim{const rule=ruleFor(policy.productId);return {id:`CLM-${Date.now()}`,policyId:policy.id,eventId:event.id,status:'paid',amount:Math.round(policy.coverage*rule.payoutRate),ruleVersion:rule.version,createdAt:new Date().toISOString()}}
export function buildSettlement(claim:Claim):Settlement{return {id:`SET-${Date.now()}`,claimId:claim.id,amount:claim.amount,currency:'USDC',status:'simulated',settledAt:new Date().toISOString()}}
export function toEventRecord(event:RiskEvent):EventRecord{return {id:event.id,productId:event.productId,kind:event.kind,status:event.status,createdAt:event.occurredAt,payload:event.payload,fingerprint:event.fingerprint}}
export function toClaimRecord(claim:Claim):ClaimRecord{return {id:claim.id,policyId:claim.policyId,eventId:claim.eventId,status:claim.status,amount:claim.amount,createdAt:claim.createdAt}}
