import {describe,it,expect} from 'vitest';
import {aggregateEvidence,evidenceFixture,eventFingerprint,isDuplicateEvidence,replayEvidence,RiskEvent} from '../lib/rails';
const event:RiskEvent={id:'EVT-EVIDENCE-1',productId:'withdrawal',kind:'withdrawal_delay',occurredAt:'2026-01-01T00:00:00.000Z',status:'verified',fingerprint:eventFingerprint('withdrawal','withdrawal_delay',{durationMinutes:45}),payload:{durationMinutes:45}};

describe('Evidence Foundation',()=>{
  it('aggregates three consistent sources into a verifiable packet',()=>{const packet=replayEvidence(event);expect(packet.sources).toHaveLength(3);expect(packet.consistency).toBe('consistent');expect(packet.freshness).toBe('fresh');expect(packet.verified).toBe(true);expect(packet.requiresReview).toBe(false);expect(packet.simulationOnly).toBe(true)});
  it('marks conflicting sources for manual review',()=>{const sources=evidenceFixture('withdrawal',event);sources[1]={...sources[1],normalizedValue:'60m-delay'};const packet=aggregateEvidence(event,sources);expect(packet.consistency).toBe('conflicted');expect(packet.requiresReview).toBe(true);expect(packet.verified).toBe(false)});
  it('marks stale evidence for manual review',()=>{const packet=aggregateEvidence(event,evidenceFixture('withdrawal',event),'2026-01-01T00:06:00.000Z');expect(packet.freshness).toBe('stale');expect(packet.requiresReview).toBe(true);expect(packet.verified).toBe(false)});
  it('replays to the same fingerprint and deterministic hash',()=>{const first=replayEvidence(event);const second=replayEvidence(event);expect(second.fingerprint).toBe(first.fingerprint);expect(second.hash).toBe(first.hash);expect(isDuplicateEvidence([first],second.fingerprint)).toBe(true)});
});
