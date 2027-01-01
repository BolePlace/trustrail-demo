# Withdrawal Continuity Contract

This document describes the simulation-only service boundary for the first TrustRail withdrawal product. It is a versioned module contract, not a public insurance API and not a production payment interface.

## Runtime boundary

The current TrustRail application is a Next.js static export. It has no server route that accepts external requests. `lib/withdrawal.ts` is therefore the service module used by local fixtures and tests. A future API service can wrap the same functions without changing the event model.

The future server adapter must add authentication, organization authorization, transactional writes, provider signature verification, replay protection, audit retention and an approved insurance-partner settlement service. The sandbox never calls a provider, handles a key, receives a premium or sends a payout.

## Versioned objects

- `WithdrawalRequest` uses `withdrawal-request.v1`. It carries the organization, designated provider, asset, network, UTC observation window, delay threshold, exclusions, idempotency key and `simulationOnly: true`.
- `WithdrawalStatusEvent` uses `withdrawal-status-event.v1`. It carries initiated, processing, completed, timeout or source-conflict status, observation and receive timestamps, source identity, signature placeholder, correlation ID and idempotency key.
- `WithdrawalProviderAdapter` exposes only `replay(request, scenario, at)`. The built-in adapter is `withdrawal-continuity-sandbox`.
- `WithdrawalEvidenceLink` links the decision to the existing `EvidencePacket` and preserves fingerprint, hash, consistency, freshness, signature state, review requirement and rule version.

## Replay scenarios

The deterministic fixture emits three simulated sources for each status transition.

- `completed` finishes below the 30-minute default threshold and returns `not-triggered`.
- `timeout` reaches 45 minutes and returns `triggered`.
- `source-conflict` makes one source disagree and returns `review-required`.

The same request and scenario produce the same event IDs, fingerprints and evidence hash. Replaying an already persisted idempotency key is a no-op.

## Safety and errors

The module validates UTC windows, scope, payload size, sensitive fields, simulation signatures and duplicate idempotency keys. Stale or conflicting evidence is routed to `review-required` and cannot be treated as a verified payout trigger. Structured error codes include `withdrawal.scope.denied`, `withdrawal.duplicate.idempotency`, `withdrawal.freshness.stale`, `withdrawal.source.conflict`, `withdrawal.signature.invalid`, `withdrawal.exclusion.applies` and `withdrawal.payload.sensitive`.

## Repository integration

`persistWithdrawalReplay` writes status events, the normalized `RiskEvent`, the existing `EvidencePacket` record and an `AuditLog` through `TrustRailRepository`. Every write is scoped to the supplied organization and uses the existing repository idempotency boundary. Local storage and memory repositories remain simulation adapters only.
