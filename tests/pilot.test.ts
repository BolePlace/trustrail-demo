import {describe,expect,it} from 'vitest';
import {DEMO_CONTEXT} from '../lib/rbac';
import {createPilotExport,exportCsv,exportJson,settleClaimOnce,transitionClaim,transitionClaimWithAudit,transitionSettlement,visibleRecords} from '../lib/pilot';
import {ACTIVE_RUN_MODE} from '../lib/mode';

describe('partner pilot readiness',()=>{
  it('defaults to simulation-only mode',()=>expect(ACTIVE_RUN_MODE).toBe('simulation-only'));
  it('exports scoped, redacted JSON and CSV with digest',()=>{
    const records=[{entityType:'Claim' as const,id:'c1',organizationId:'org-demo',status:'open',payload:{token:'secret',safe:'ok'}},{entityType:'Claim' as const,id:'c2',organizationId:'other',status:'open',payload:{safe:'hidden'}}];
    const bundle=createPilotExport(DEMO_CONTEXT,records,'simulation-only','2026-01-01T00:00:00.000Z');
    expect(bundle.recordCount).toBe(1); expect(exportJson(bundle)).not.toContain('secret'); expect(exportJson(bundle)).toContain('[REDACTED]'); expect(exportCsv(bundle)).toContain('trustrail.pilot-export.v1'); expect(bundle.contentDigest).toMatch(/^fnv1a-/);
  });
  it('allows only legal claim transitions and is idempotent on same status',()=>{
    expect(transitionClaim('open','review').ok).toBe(true); expect(transitionClaim('review','approved').ok).toBe(true); expect(transitionClaim('approved','paid').ok).toBe(true); expect(transitionClaim('paid','open').ok).toBe(false); expect(transitionClaim('paid','paid').changed).toBe(false);
  });
  it('writes an audit record for illegal transitions',()=>{const result=transitionClaimWithAudit({id:'c1',policyId:'p1',eventId:'e1',status:'paid',amount:1,createdAt:'2026-01-01T00:00:00Z'},'open');expect(result.transition.ok).toBe(false);expect(result.audit.action).toBe('claim_transition_rejected');});
  it('blocks duplicate settlement creation idempotently',()=>{const first=settleClaimOnce([],'c1',100);expect(first.duplicate).toBe(false);const second=settleClaimOnce(first.settlement?[first.settlement]:[],'c1',100);expect(second.duplicate).toBe(true);expect(second.audit.action).toBe('settlement_duplicate_blocked');});
  it('protects settlement finality and duplicate settlement transition',()=>{expect(transitionSettlement('pending','processing').ok).toBe(true);expect(transitionSettlement('processing','paid').ok).toBe(true);expect(transitionSettlement('paid','paid').changed).toBe(false);expect(transitionSettlement('paid','processing').error?.code).toBe('already_final')});
  it('keeps legacy records without organization visible',()=>{expect(visibleRecords(DEMO_CONTEXT,[{entityType:'RiskEvent',id:'legacy'}])).toHaveLength(1)});
});
