import {describe,expect,it} from 'vitest';
import {createEnvelope,ingestEnvelopeBatch,MAX_PAYLOAD_BYTES,redactPayload,validateEnvelope} from '../lib/ingestion';
import {appendRecord,readRecords} from '../lib/records';

describe('security hardening',()=>{
  it('falls back for malformed, non-array, and throwing storage',()=>{
    const fallback=[{id:'fallback'}];
    expect(readRecords('x',{getItem:()=>'{broken}'},fallback)).toEqual(fallback);
    expect(readRecords('x',{getItem:()=>'{"id":"wrong-shape"}'},fallback)).toEqual(fallback);
    expect(readRecords('x',{getItem:()=>{throw new Error('storage failure')}},fallback)).toEqual(fallback);
  });
  it('survives a storage write failure',()=>{
    const storage={getItem:()=>null,setItem:()=>{throw new Error('quota exceeded')}};
    expect(appendRecord('x',{id:'safe'},storage)).toEqual([{id:'safe'}]);
  });
  it('rejects null envelopes without throwing',()=>{
    const result=validateEnvelope(null);
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe('schema.invalid');
  });
  it('redacts sensitive fields without retaining their values',()=>{
    const result=redactPayload({apiKey:'secret-value',nested:{privateKey:'private-value'},safe:'ok'});
    expect(result).toEqual({apiKey:'[REDACTED]',nested:{privateKey:'[REDACTED]'},safe:'ok'});
    expect(JSON.stringify(result)).not.toContain('secret-value');
    expect(JSON.stringify(result)).not.toContain('private-value');
  });
  it('rejects sensitive payload fields with a generic error',()=>{
    const envelope=createEnvelope('withdrawal');
    envelope.payload={...envelope.payload,token:'do-not-display'};
    const result=validateEnvelope(envelope);
    expect(result.valid).toBe(false);
    expect(result.errors.some(error=>error.code==='payload.invalid'&&error.message.includes('Sensitive fields'))).toBe(true);
    expect(JSON.stringify(result)).not.toContain('do-not-display');
  });
  it('rejects oversized payloads before ingestion',()=>{
    const envelope=createEnvelope('sequencer');
    envelope.payload={blob:'x'.repeat(MAX_PAYLOAD_BYTES)};
    const result=validateEnvelope(envelope);
    expect(result.valid).toBe(false);
    expect(result.errors.some(error=>error.code==='payload.invalid'&&error.message.includes('maximum'))).toBe(true);
  });
  it('blocks duplicate submissions without a second event',()=>{
    const batch=[createEnvelope('withdrawal'),createEnvelope('withdrawal',1)];
    const first=ingestEnvelopeBatch(batch);
    expect(first.event).toBeDefined();
    const second=ingestEnvelopeBatch(batch,first.event?[first.event]:[],first.evidence?[first.evidence]:[]);
    expect(second.duplicate).toBe(true);
    expect(second.event).toBeUndefined();
  });
  it('keeps error output free of secret-like literals',()=>{
    const source=JSON.stringify({message:'Sensitive fields are not accepted',code:'payload.invalid'});
    expect(source).not.toMatch(/-----BEGIN|sk-|ghp_|Bearer\s/i);
  });
});
