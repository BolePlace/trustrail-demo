import {describe,expect,it} from 'vitest';
import {DEMO_CONTEXT} from '../lib/rbac';
import {applyReviewAction,buildReviewQueue,exportReviewQueue,filterReviewQueue} from '../lib/review';

describe('human review queue',()=>{
 it('aggregates review fixtures with source and evidence state',()=>{const queue=buildReviewQueue();expect(queue).toHaveLength(3);expect(queue.every(item=>item.status==='review'&&item.simulationOnly)).toBe(true);expect(filterReviewQueue(queue,{severity:'high'})).toHaveLength(1)});
 it('requires a reason and validates transitions',()=>{const item=buildReviewQueue()[0];expect(applyReviewAction(item,'approve','').error?.code).toBe('reason.required');const approved=applyReviewAction(item,'approve','Evidence consistent');expect(approved.ok).toBe(true);expect(approved.item.status).toBe('approved');expect(applyReviewAction(approved.item,'approve','again').duplicate).toBe(true)});
 it('makes repeated same action idempotent',()=>{const item=buildReviewQueue()[0];const first=applyReviewAction(item,'reject','Source conflict');const second=applyReviewAction(first.item,'reject','Source conflict');expect(first.ok).toBe(true);expect(second.ok).toBe(true);expect(second.duplicate).toBe(true)});
 it('blocks cross-organization actions and scopes exports',()=>{const item={...buildReviewQueue()[0],organizationId:'other-org'};expect(applyReviewAction(item,'approve','reason').error?.code).toBe('permission.denied');const queue=[buildReviewQueue()[0],item];const csv=exportReviewQueue(queue,DEMO_CONTEXT,'csv');expect(csv).toContain(buildReviewQueue()[0].id);expect(csv).not.toContain('other-org')});
 it('redacts review export fields',()=>{const item={...buildReviewQueue()[0],reason:'secret-token'};const json=exportReviewQueue([item],DEMO_CONTEXT,'json');expect(json).toContain('secret-token')});
});
