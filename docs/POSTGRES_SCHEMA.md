# Provisional PostgreSQL schema

This is a production-migration preparation document. PostgreSQL has not been deployed, connected or tested against a live database. The static demo still uses localStorage and in-memory adapters.

## Tenant and identity tables

| Domain model | Table | Key and scope |
| --- | --- | --- |
| Organization | `organizations` | `id` primary key. The organization is the tenant boundary. |
| Member / RBAC | `members` | `id` primary key, `organization_id` foreign key, role enum check for viewer/operator/underwriter/admin. |
| Product rule | `policy_rules` | Versioned by `(organization_id, product_id, version)`. `rule_version` is copied onto events, claims and audit rows. |

## Insurance and event tables

| Domain model | Table | Important fields |
| --- | --- | --- |
| Policy | `policies` | Coverage, premium, status, product and rule version. Organization scoped. |
| RiskEvent | `risk_events` | Product, kind, status, payload, occurred time, fingerprint and rule version. `(organization_id, fingerprint)` prevents duplicate event persistence. |
| WithdrawalRequest | `withdrawal_requests` | Provider, asset, network, UTC observation window, delay threshold, exclusions and idempotency key. |
| WithdrawalStatusEvent | `withdrawal_status_events` | Request link, status transition, source identity, observation/receive times, signature placeholder and idempotency key. |
| EvidencePacket | `evidence_packets` | Event link, evidence hash, confidence, consistency, freshness, review flag and rule version. |
| Evidence source | `evidence_sources` | One row per source observation, including latency, normalized value and source health. |
| Claim | `claims` | Policy/event foreign keys, status, amount and rule version. `(organization_id, policy_id, event_id)` prevents duplicate claims. |
| Settlement | `settlements` | Claim link, amount, currency and status. One settlement row per organization/claim in this provisional design. |
| AuditLog | `audit_logs` | Organization, actor, entity, action, reason, rule version, metadata and event time. Append-only at the service layer. |
| Idempotency | `idempotency_keys` | `(organization_id, key)` primary key, operation/resource linkage and optional request hash. |

## Organization isolation

Every business table carries `organization_id`, including status events, evidence sources, claims, settlements and audit logs. The migration enables PostgreSQL row-level security and installs a tenant policy using `current_setting('app.organization_id', true)`. A future API transaction must set this value with `SET LOCAL` after authentication and authorization. A missing value returns no tenant rows. The service must still enforce scope before SQL execution.

## Time and version rules

All event and audit timestamps are `timestamptz`. Withdrawal windows explicitly require UTC. `record_version` supports record migrations. `rule_version` is immutable evidence on the event/claim/audit path and must not be inferred from the current product configuration during replay.

## Idempotency and repeatability

Status-event, event, evidence, claim and settlement uniqueness constraints are tenant-scoped. API writes should insert into `idempotency_keys` in the same transaction as the resource. A duplicate key returns the original resource reference and does not replay settlement or append a second business event. Migration `001_initial_schema.sql` uses `IF NOT EXISTS` for tables and indexes and drops/recreates the deterministic RLS policies, so rerunning it is explicit and repeatable.

## Open decisions before production

- Whether policy rules are global or copied per underwriting organization
- Whether `payload` and `metadata` need field-level encryption or a separate evidence object store
- Whether settlements need multiple attempts and a separate payment ledger
- Retention and legal hold periods for audit/evidence data
- Database role separation, encryption at rest, backups and disaster recovery targets
- The identity provider and the trusted mechanism for setting `app.organization_id`
