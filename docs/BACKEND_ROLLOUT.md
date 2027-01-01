# Backend rollout plan

This is a provisional rollout plan. No PostgreSQL instance, API service, authentication provider or production settlement service is connected by the TrustRail demo.

## 1. Prepare

1. Freeze the TypeScript contracts in `lib/records.ts`, `lib/withdrawal.ts` and `lib/server-service.ts`.
2. Review `backend/migrations/001_initial_schema.sql` with an experienced PostgreSQL engineer and the insurance/compliance owner.
3. Choose the identity provider, API runtime, database ownership model, encryption policy, retention period and insurer/MGA operating boundary.
4. Provision a non-production PostgreSQL database with separate migration and application roles. Do not place credentials in the repository or client bundle.

## 2. Migrate

1. Apply the migration in a transaction through a controlled migration runner.
2. Set `app.organization_id` with `SET LOCAL` inside every authenticated transaction.
3. Implement a PostgreSQL `TrustRailRepository` adapter behind the existing `TrustRailServerService` interface.
4. Backfill only explicitly approved demo or pilot records. Preserve `record_version`, `rule_version`, fingerprints and original timestamps.
5. Compare localStorage/in-memory replay results with the database adapter for completed, timeout, conflict, duplicate and stale evidence paths.

## 3. Pilot cutover

1. Run the API in read-only shadow mode first. Compare evidence, review and audit results without accepting money or making a coverage decision.
2. Enable writes for a single approved organization with synthetic or partner-approved test data.
3. Require provider signature verification, webhook replay protection, structured audit logging, request limits, organization authorization and manual insurer/MGA approval before any real pilot event.
4. Keep settlement simulated until the underwriting partner, legal review and reconciliation process are approved.

## Rollback

- Stop API writes and revoke the deployment credential.
- Keep the last known-good migration and application version pinned.
- Restore the latest encrypted database backup into an isolated recovery instance. Do not delete audit data during rollback.
- Replay approved events from the append-only audit/event records after the schema and rule versions are verified.
- If a tenant-scoping defect is suspected, disable all reads for affected tenants until the RLS and API authorization checks are reviewed.

## Backup and audit requirements

Production must define encrypted backups, point-in-time recovery, restore drills, geographic redundancy, retention/legal-hold periods and a tamper-evident audit export. Audit rows, rule versions, evidence hashes, idempotency keys and settlement attempts must survive application rollback.

## Unresolved architecture choices

PostgreSQL is the current recommendation for transactional records. It is not a deployment decision. The team still needs to decide whether large evidence payloads belong in PostgreSQL or object storage, how keys/signatures are managed, whether the API is a standalone service, how insurer/MGA permissions are represented, and which settlement ledger is authoritative.
