import {describe,expect,it} from 'vitest';
import {INTEGRATION_SCHEMA_VERSION,createIntegrationEnvelope,replayIntegration,validateIntegration} from '../lib/integration';

describe('partner integration kit',()=>{
  const risk={id:'EVT-1',productId:'withdrawal',kind:'withdrawal_delay',occurredAt:'2026-01-01T10:00:00Z',apiKey:'should-not-leak'};
  it('uses a versioned envelope and redacts examples',()=>{const env=createIntegrationEnvelope('RiskEvent',risk);expect(env.schemaVersion).toBe(INTEGRATION_SCHEMA_VERSION);expect(env.simulationOnly).toBe(true);expect(JSON.stringify(env)).not.toContain('should-not-leak');expect(env.signature.status).toBe('placeholder')});
  it('validates required and enum fields',()=>{expect(validateIntegration('Claim',{id:'c',policyId:'p',eventId:'e',status:'invalid'}).valid).toBe(false);expect(validateIntegration('RiskEvent',{id:'e'}).errors.some(e=>e.code==='required.missing')).toBe(true)});
  it('blocks duplicate webhook replay deterministically',()=>{const first=replayIntegration('RiskEvent',risk);const second=replayIntegration('RiskEvent',risk,[first.envelope.idempotencyKey]);expect(first.accepted).toBe(true);expect(second.accepted).toBe(false);expect(second.duplicate).toBe(true);expect(second.envelope.eventId).toBe(first.envelope.eventId)});
  it('rejects oversized field sets',()=>{const payload=Object.fromEntries(Array.from({length:65},(_,i)=>['f'+i,i]));expect(validateIntegration('AuditLog',payload).errors.some(e=>e.code==='payload.invalid')).toBe(true)});
});
