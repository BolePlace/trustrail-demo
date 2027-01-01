# TrustRail Server Service Contract

`lib/server-service.ts` defines the replaceable server-side boundary for TrustRail. The current application is a Next.js static export, so this slice adds no route and makes no network request. `InMemoryTrustRailService` is a contract implementation for tests and local partner review.

## Operations

- `ingestWithdrawal` accepts a versioned `WithdrawalRequest` plus either a deterministic sandbox scenario or status events. It validates organization scope, delegates to the existing Withdrawal Continuity service, writes through `TrustRailRepository`, and returns the linked RiskEvent, EvidencePacket, decision and accepted event count.
- `lookupEvidence` reads only organization-visible `EvidenceRecord` rows and supports event or fingerprint filters.
- `lookupClaims` reads only organization-visible `ClaimRecord` rows and supports policy or event filters.
- `lookupReviews` reuses the existing review queue fixture and scopes it to the requested organization.
- `appendAudit` appends through the existing repository audit boundary and rejects a mismatched organization.

All operations return `{ok: true, value}` or `{ok: false, error}`. Service errors are structured with codes such as `service.scope.denied`, `service.duplicate`, `service.not_found`, `service.invalid_request`, `service.sensitive_payload` and `service.storage`.

## Idempotency and isolation

Withdrawal status events use their existing idempotency keys. Repeating the same ingest returns a successful duplicate result without adding status events, evidence or audit rows. Every read and write receives a `RepositoryScope`. The in-memory adapter does not expose records belonging to another organization.

## Production replacement

A production adapter must replace `createMemoryRepository()` with a transactional database-backed `TrustRailRepository` and add authentication, authorization, request-size limits, provider signature verification, key custody, webhook replay protection, audit retention, observability, insurer/MGA approval and a real settlement service. The contract does not provide a live API, real login, real provider connectivity, real premiums or real claims.

## Static demo boundary

The static site continues to use simulation-only browser state and has no server endpoint. A future server pilot can expose these operations behind an API route or a separate service while keeping the same TypeScript contract and repository boundary. No secret, private key, token or real customer data belongs in the demo adapter.
