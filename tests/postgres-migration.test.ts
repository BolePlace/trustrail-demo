import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const migration=readFileSync(join(process.cwd(),'backend/migrations/001_initial_schema.sql'),'utf8');
const schemaDoc=readFileSync(join(process.cwd(),'docs/POSTGRES_SCHEMA.md'),'utf8');
const rolloutDoc=readFileSync(join(process.cwd(),'docs/BACKEND_ROLLOUT.md'),'utf8');

describe('provisional PostgreSQL migration contract',()=>{
  it('covers core entities and withdrawal continuity tables',()=>{
    for(const table of ['organizations','members','policy_rules','policies','risk_events','withdrawal_requests','withdrawal_status_events','evidence_packets','evidence_sources','claims','settlements','idempotency_keys','audit_logs'])expect(migration).toContain(`CREATE TABLE IF NOT EXISTS ${table}`);
    for(const field of ['organization_id','record_version','created_at','updated_at','rule_version','idempotency_key'])expect(migration).toContain(field);
  });
  it('contains tenant isolation and idempotency constraints',()=>{
    expect(migration).toContain('ENABLE ROW LEVEL SECURITY');
    expect(migration).toContain("current_setting(''app.organization_id'', true)");
    expect(migration).toContain('UNIQUE (organization_id, idempotency_key)');
    expect(migration).toContain('UNIQUE (organization_id, fingerprint)');
    expect(migration).toContain('UNIQUE (organization_id, policy_id, event_id)');
    expect(migration).toContain('BEGIN;');
    expect(migration).toContain('COMMIT;');
  });
  it('documents provisional status and rollout controls',()=>{
    expect(schemaDoc).toContain('has not been deployed');
    expect(schemaDoc).toContain('organization_id');
    expect(schemaDoc).toContain('rule_version');
    expect(schemaDoc).toContain('idempotency');
    expect(rolloutDoc).toContain('Rollback');
    expect(rolloutDoc).toContain('backup');
    expect(rolloutDoc).toContain('PostgreSQL is the current recommendation');
  });
});
