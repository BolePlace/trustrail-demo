import {describe,expect,it} from 'vitest';
import {createMemoryRepository} from '../lib/persistence';
import {createInMemoryTrustRailService,serviceWithdrawalFixture} from '../lib/server-service';
import {createWithdrawalReplayFixture} from '../lib/withdrawal';

describe('TrustRail server service contract',()=>{
  it('ingests a sandbox withdrawal and exposes linked evidence',async()=>{
    const service=createInMemoryTrustRailService();
    const context={organizationId:'org-service',actorId:'operator-1'};
    const ingested=await service.ingestWithdrawal(serviceWithdrawalFixture(context,'timeout'),context);
    expect(ingested.ok).toBe(true);
    if(!ingested.ok)return;
    expect(ingested.value.replay.decision.outcome).toBe('triggered');
    expect(ingested.value.replay.evidence).toBeTruthy();
    expect(ingested.value.replay.evidence?.eventId).toBeTruthy();
    const all=await service.lookupEvidence({},context);
    expect(all.ok&&all.value).toHaveLength(1);
    const evidence=await service.lookupEvidence({eventId:ingested.value.replay.riskEvent?.id},context);
    expect(evidence.ok&&evidence.value).toHaveLength(1);
  });

  it('keeps ingest idempotent and returns structured duplicate result',async()=>{
    const service=createInMemoryTrustRailService();
    const context={organizationId:'org-service',actorId:'operator-1'};
    const input=serviceWithdrawalFixture(context,'timeout');
    const first=await service.ingestWithdrawal(input,context);
    const second=await service.ingestWithdrawal(input,context);
    expect(first.ok).toBe(true);
    expect(second.ok&&second.value.duplicate).toBe(true);
    expect(second.ok&&second.value.acceptedStatusEvents).toBe(0);
  });

  it('rejects cross-organization ingestion and audit writes',async()=>{
    const service=createInMemoryTrustRailService();
    const input=serviceWithdrawalFixture({organizationId:'org-a',actorId:'a'},'completed');
    const denied=await service.ingestWithdrawal(input,{organizationId:'org-b',actorId:'b'});
    expect(denied.ok).toBe(false);
    if(!denied.ok)expect(denied.error.code).toBe('service.scope.denied');
    const audit=await service.appendAudit({id:'AUD-1',entityType:'Test',entityId:'1',action:'test',at:'2026-01-01T00:00:00Z',organizationId:'org-a',metadata:{}},{organizationId:'org-b'});
    expect(audit.ok).toBe(false);
    if(!audit.ok)expect(audit.error.code).toBe('service.scope.denied');
  });

  it('looks up claims and reviews through existing record and review boundaries',async()=>{
    const repository=createMemoryRepository({'trustrail-claims-v1':[{id:'CLM-1',organizationId:'org-a',policyId:'POL-1',eventId:'EVT-1',status:'review',amount:10,createdAt:'2026-01-01T00:00:00Z'}]});
    const service=createInMemoryTrustRailService(repository);
    const claims=await service.lookupClaims({policyId:'POL-1'},{organizationId:'org-a'});
    expect(claims.ok&&claims.value).toHaveLength(1);
    const hidden=await service.lookupClaims({},{organizationId:'org-b'});
    expect(hidden.ok&&hidden.value).toHaveLength(0);
    const reviews=await service.lookupReviews({status:'review'},{organizationId:'org-a',actorId:'operator'});
    expect(reviews.ok&&reviews.value.length).toBeGreaterThan(0);
  });

  it('does not expose sensitive values from a rejected event',async()=>{
    const service=createInMemoryTrustRailService();
    const context={organizationId:'org-service',actorId:'operator-1'};
    const input=serviceWithdrawalFixture(context,'timeout');
    input.events=[{...createWithdrawalReplayFixture('timeout',input.request).events[0],apiKey:'secret-value'} as never];
    const result=await service.ingestWithdrawal(input,context);
    expect(result.ok).toBe(false);
    expect(JSON.stringify(result)).not.toContain('secret-value');
  });
});
