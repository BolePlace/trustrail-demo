import {describe,it,expect} from 'vitest';
import {createSourceAdapter,createEnvelope,ingestEnvelopeBatch,validateEnvelope,envelopeFingerprint} from '../lib/ingestion';

describe('partner event adapters',()=>{
  it('replays three source envelopes for each Beta product',()=>{
    for(const product of ['withdrawal','sequencer','slashing'] as const){
      const envelopes=createSourceAdapter(product).replay();
      expect(envelopes).toHaveLength(3);
      expect(new Set(envelopes.map(e=>e.source.id)).size).toBe(3);
      expect(envelopes.every(e=>e.simulationOnly)).toBe(true);
    }
  });
  it('validates a replay batch and links EvidencePacket to RiskEvent',()=>{
    const batch=createSourceAdapter('withdrawal').replay();
    const result=ingestEnvelopeBatch(batch);
    expect(result.validation.valid).toBe(true);
    expect(result.event?.id).toBe(batch[0].eventId);
    expect(result.evidence?.eventId).toBe(result.event?.id);
    expect(result.evidence?.sources).toHaveLength(3);
    expect(result.relation?.correlationId).toBe(batch[0].correlationId);
  });
  it('rejects invalid payload with structured errors',()=>{
    const invalid=createEnvelope('slashing');
    invalid.payload={attributable:'yes'};
    const result=validateEnvelope(invalid);
    expect(result.valid).toBe(false);
    expect(result.errors.some(error=>error.code==='payload.invalid')).toBe(true);
  });
  it('deduplicates same idempotency fingerprint',()=>{
    const envelope=createEnvelope('sequencer');
    const event={id:envelope.eventId,productId:envelope.productId,kind:envelope.kind,occurredAt:envelope.observedAt,status:'verified' as const,fingerprint:envelopeFingerprint(envelope),payload:envelope.payload};
    const result=ingestEnvelopeBatch([envelope],[event]);
    expect(result.duplicate).toBe(true);
    expect(result.event).toBeUndefined();
  });
  it('marks stale source observations invalid before evidence aggregation',()=>{
    const old=createEnvelope('withdrawal',0,'2025-12-31T00:00:00Z');
    const result=validateEnvelope(old,'2026-01-01T00:00:00Z');
    expect(result.valid).toBe(false);
    expect(result.errors.some(error=>error.code==='freshness.stale')).toBe(true);
  });
  it('does not bypass the evidence conflict review path',()=>{
    const batch=createSourceAdapter('sequencer').replay();
    batch[1].payload={...batch[1].payload,durationMinutes:8};
    const result=ingestEnvelopeBatch(batch);
    expect(result.evidence?.consistency).toBe('conflicted');
    expect(result.evidence?.requiresReview).toBe(true);
    expect(result.evidence?.verified).toBe(false);
  });
});
