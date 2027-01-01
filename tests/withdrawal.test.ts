import {describe,expect,it} from 'vitest';
import {createMemoryRepository} from '../lib/persistence';
import {createWithdrawalReplayFixture,createWithdrawalRequest,evaluateWithdrawal,persistWithdrawalReplay,validateWithdrawalRequest,validateWithdrawalStatusEvent,withdrawalSandboxAdapter,WITHDRAWAL_STATUS_KEY} from '../lib/withdrawal';

describe('Withdrawal Continuity contract and sandbox',()=>{
  it('replays completed, timeout and source-conflict deterministically',()=>{
    const request=createWithdrawalRequest();
    const completed=createWithdrawalReplayFixture('completed',request);
    const timeout=createWithdrawalReplayFixture('timeout',request);
    const conflict=createWithdrawalReplayFixture('source-conflict',request);
    expect(completed.events.map(event=>event.status)).toContain('completed');
    expect(completed.decision.outcome).toBe('not-triggered');
    expect(timeout.decision.outcome).toBe('triggered');
    expect(conflict.decision.outcome).toBe('review-required');
    expect(conflict.decision.evidence.consistency).toBe('conflicted');
    expect(createWithdrawalReplayFixture('timeout',request).decision.evidence.hash).toBe(timeout.decision.evidence.hash);
  });

  it('enforces UTC observation windows and threshold decisions',()=>{
    const request=createWithdrawalRequest({delayThresholdMinutes:30});
    expect(validateWithdrawalRequest({...request,observationWindow:{...request.observationWindow,timezone:'Asia/Shanghai'}}).ok).toBe(false);
    const replay=createWithdrawalReplayFixture('completed',request);
    const evaluated=evaluateWithdrawal(request,replay.finalEvents);
    expect(evaluated.ok&&evaluated.value.thresholdMinutes).toBe(30);
    const outside={...replay.finalEvents[0],observedAt:'2025-12-31T23:00:00Z'};
    const result=evaluateWithdrawal(request,[outside,...replay.finalEvents.slice(1)]);
    expect(result.ok&&result.value.outcome).toBe('review-required');
  });

  it('rejects stale or invalid signatures before evidence is trusted',()=>{
    const request=createWithdrawalRequest();
    const replay=createWithdrawalReplayFixture('timeout',request);
    const stale={...replay.finalEvents[0],receivedAt:'2026-01-01T10:00:00Z'};
    expect(validateWithdrawalStatusEvent(stale,request).ok).toBe(true);
    const decision=evaluateWithdrawal(request,[{...stale,observedAt:'2025-12-31T00:00:00Z'},...replay.finalEvents.slice(1)]);
    expect(decision.ok&&decision.value.outcome).toBe('review-required');
    const invalid={...replay.finalEvents[0],signature:{...replay.finalEvents[0].signature,value:''}};
    expect(validateWithdrawalStatusEvent(invalid,request).ok).toBe(false);
  });

  it('applies exclusions and keeps sensitive values out of errors',()=>{
    const request=createWithdrawalRequest({providerId:'unregistered-provider',exclusions:['unregistered-provider']});
    const replay=createWithdrawalReplayFixture('timeout',request);
    expect(replay.decision.outcome).toBe('excluded');
    const secret={...replay.finalEvents[0],asset:'USDC',...( {apiKey:'secret'} as unknown as object)};
    const result=validateWithdrawalStatusEvent(secret,request);
    expect(JSON.stringify(result)).not.toContain('secret');
  });

  it('persists through the repository boundary, deduplicates, and isolates organizations',()=>{
    const repository=createMemoryRepository();
    const request=createWithdrawalRequest({organizationId:'org-a'});
    const replay=createWithdrawalReplayFixture('timeout',request);
    const scope={organizationId:'org-a',actorId:'demo-user'};
    const first=persistWithdrawalReplay(repository,scope,replay);
    expect(first.ok).toBe(true);
    const second=persistWithdrawalReplay(repository,scope,replay);
    expect(second.ok&&second.value.duplicate).toBe(true);
    const rows=repository.readScoped(WITHDRAWAL_STATUS_KEY,scope);
    expect(rows.ok&&rows.value.length).toBe(9);
    const denied=persistWithdrawalReplay(repository,{organizationId:'org-b'},replay);
    expect(denied.ok).toBe(false);
    expect(withdrawalSandboxAdapter.replay(request,'completed')).toHaveLength(9);
  });
});
