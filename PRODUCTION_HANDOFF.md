# TrustRail production handoff boundary

The current site uses a `TrustRailRepository` boundary with a localStorage adapter and an in-memory contract adapter. Both are simulation-only. The static site does not provide production persistence or authorization.

A production adapter must provide authenticated organization-scoped reads and writes, server-side authorization, database transactions, optimistic/version checks, durable idempotency keys, append-only audit retention, signed webhook verification with managed keys, external source freshness and consistency checks, and human approval controls before any settlement. Payment execution must be isolated behind a regulated settlement service and an explicit approval workflow.

Required migration steps include importing legacy records at `recordVersion` 2, assigning an explicit organization, preserving original timestamps and audit lineage, rejecting ambiguous ownership, and verifying idempotency keys before replay. No client-side secret, signing key, private key, or production token belongs in this static bundle.
