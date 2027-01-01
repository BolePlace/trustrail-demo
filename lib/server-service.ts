import {AuditLogRecord,ClaimRecord,EvidenceRecord} from './records';
import {RepositoryScope,TrustRailRepository,RepositoryResult,createMemoryRepository} from './persistence';
import {buildReviewQueue,ReviewItem} from './review';
import {buildScenarioPack,SCENARIO_IDS} from './scenarios';
import {createWithdrawalReplayFixture,createWithdrawalReplayFromEvents,createWithdrawalRequest,WithdrawalReplay,WithdrawalScenario,WithdrawalStatusEvent,persistWithdrawalReplay,WithdrawalRequest} from './withdrawal';

export const SERVICE_CONTRACT_VERSION='trustrail.server-service.v1' as const;
export type ServiceErrorCode='service.invalid_request'|'service.scope.denied'|'service.not_found'|'service.duplicate'|'service.storage'|'service.sensitive_payload';
export type ServiceError={code:ServiceErrorCode;message:string;field?:string;details?:Record<string,string|number|boolean>};
export type ServiceResult<T>={ok:true;value:T}|{ok:false;error:ServiceError};
export type ServiceContext=RepositoryScope;
export type WithdrawalIngestInput={request:WithdrawalRequest;scenario?:WithdrawalScenario;events?:WithdrawalStatusEvent[]};
export type WithdrawalIngestOutput={contractVersion:typeof SERVICE_CONTRACT_VERSION;replay:WithdrawalReplay;acceptedStatusEvents:number;duplicate:boolean;simulationOnly:true};
export type EvidenceLookup={eventId?:string;fingerprint?:string};
export type ClaimLookup={policyId?:string;eventId?:string};
export type ReviewLookup={status?:ReviewItem['status'];severity?:ReviewItem['severity']};

export interface TrustRailServerService {
  ingestWithdrawal(input:WithdrawalIngestInput,context:ServiceContext):Promise<ServiceResult<WithdrawalIngestOutput>>;
  lookupEvidence(query:EvidenceLookup,context:ServiceContext):Promise<ServiceResult<EvidenceRecord[]>>;
  lookupClaims(query:ClaimLookup,context:ServiceContext):Promise<ServiceResult<ClaimRecord[]>>;
  lookupReviews(query:ReviewLookup,context:ServiceContext):Promise<ServiceResult<ReviewItem[]>>;
  appendAudit(audit:AuditLogRecord,context:ServiceContext):Promise<ServiceResult<AuditLogRecord>>;
}

function error(code:ServiceErrorCode,message:string,field?:string):ServiceResult<never>{return {ok:false,error:{code,message,field}}}
function repositoryError(result:RepositoryResult<unknown>):ServiceResult<never>{if(result.ok)return error('service.storage','Unexpected repository result');const code=result.error.code==='scope.denied'?'service.scope.denied':result.error.code==='duplicate.idempotency'?'service.duplicate':result.error.code==='record.invalid'?'service.not_found':'service.storage';return {ok:false,error:{code,message:result.error.message}}}

export class InMemoryTrustRailService implements TrustRailServerService {
  readonly contractVersion=SERVICE_CONTRACT_VERSION;
  constructor(readonly repository:TrustRailRepository=createMemoryRepository()){}
  async ingestWithdrawal(input:WithdrawalIngestInput,context:ServiceContext):Promise<ServiceResult<WithdrawalIngestOutput>>{
    if(!input?.request||input.request.organizationId!==context.organizationId)return error('service.scope.denied','Withdrawal request is outside the organization scope','organizationId');
    const replay=input.events?.length?createWithdrawalReplayFromEvents(input.request,input.events):createWithdrawalReplayFixture(input.scenario??'timeout',input.request);
    const persisted=persistWithdrawalReplay(this.repository,context,replay);
    if(!persisted.ok){const first=persisted.errors[0];const code=first.code==='withdrawal.scope.denied'?'service.scope.denied':first.code==='withdrawal.duplicate.idempotency'?'service.duplicate':first.code==='withdrawal.payload.sensitive'?'service.sensitive_payload':'service.invalid_request';return {ok:false,error:{code,message:first.message,field:first.field}}}
    return {ok:true,value:{contractVersion:this.contractVersion,replay,acceptedStatusEvents:persisted.value.statusCount,duplicate:persisted.value.duplicate,simulationOnly:true}};
  }
  async lookupEvidence(query:EvidenceLookup,context:ServiceContext):Promise<ServiceResult<EvidenceRecord[]>>{
    const result=this.repository.readScoped<EvidenceRecord>('trustrail-evidence-v1',context);if(!result.ok)return repositoryError(result);
    const rows=result.value.filter(row=>(!query.eventId||row.eventId===query.eventId)&&(!query.fingerprint||row.fingerprint===query.fingerprint));return {ok:true,value:rows};
  }
  async lookupClaims(query:ClaimLookup,context:ServiceContext):Promise<ServiceResult<ClaimRecord[]>>{
    const result=this.repository.readScoped<ClaimRecord>('trustrail-claims-v1',context);if(!result.ok)return repositoryError(result);
    return {ok:true,value:result.value.filter(row=>(!query.policyId||row.policyId===query.policyId)&&(!query.eventId||row.eventId===query.eventId))};
  }
  async lookupReviews(query:ReviewLookup,context:ServiceContext):Promise<ServiceResult<ReviewItem[]>>{
    const auth={organization:{id:context.organizationId,name:'Server simulation organization',mode:'simulation' as const},member:{id:context.actorId??'service-simulation',organizationId:context.organizationId,displayName:'Service simulation actor',role:'operator' as const},simulationOnly:true as const};
    const rows=buildReviewQueue(SCENARIO_IDS.map(buildScenarioPack),auth).filter(row=>(!query.status||row.status===query.status)&&(!query.severity||row.severity===query.severity));
    return {ok:true,value:rows};
  }
  async appendAudit(audit:AuditLogRecord,context:ServiceContext):Promise<ServiceResult<AuditLogRecord>>{
    if(audit.organizationId&&audit.organizationId!==context.organizationId)return error('service.scope.denied','Audit record is outside the organization scope','organizationId');
    const result=this.repository.appendAudit(audit,context);if(!result.ok)return repositoryError(result);return {ok:true,value:result.value};
  }
}

export function createInMemoryTrustRailService(repository?:TrustRailRepository):InMemoryTrustRailService{return new InMemoryTrustRailService(repository)}
export function serviceWithdrawalFixture(context:ServiceContext,scenario:WithdrawalScenario='timeout'):WithdrawalIngestInput{return {request:createWithdrawalRequest({organizationId:context.organizationId}),scenario}}
