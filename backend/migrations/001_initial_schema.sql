-- TrustRail provisional PostgreSQL schema design.
-- This file describes a migration only. It is not executed by the static demo.
-- A deployment must run it inside a reviewed transaction with app.organization_id
-- set by the authenticated server request.

BEGIN;

CREATE TABLE IF NOT EXISTS organizations (
  id text PRIMARY KEY,
  name text NOT NULL,
  mode text NOT NULL DEFAULT 'simulation' CHECK (mode IN ('simulation', 'pilot', 'live')),
  record_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('viewer', 'operator', 'underwriter', 'admin')),
  record_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, id)
);

CREATE TABLE IF NOT EXISTS policy_rules (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  version text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('parametric', 'event-review')),
  threshold numeric NOT NULL,
  window_minutes integer NOT NULL,
  payout_rate numeric NOT NULL,
  effective_from timestamptz NOT NULL,
  description text NOT NULL,
  record_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, product_id, version)
);

CREATE TABLE IF NOT EXISTS policies (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  holder_ref text NOT NULL,
  coverage numeric NOT NULL,
  premium numeric NOT NULL,
  days integer NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'triggered', 'paid')),
  rule_version text NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  record_version integer NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS withdrawal_requests (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  policy_id text REFERENCES policies(id) ON DELETE SET NULL,
  provider_id text NOT NULL,
  asset text NOT NULL,
  network text NOT NULL,
  requested_at timestamptz NOT NULL,
  window_starts_at timestamptz NOT NULL,
  window_ends_at timestamptz NOT NULL,
  window_timezone text NOT NULL DEFAULT 'UTC' CHECK (window_timezone = 'UTC'),
  max_window_minutes integer NOT NULL CHECK (max_window_minutes > 0),
  delay_threshold_minutes integer NOT NULL CHECK (delay_threshold_minutes > 0),
  exclusions jsonb NOT NULL DEFAULT '[]'::jsonb,
  idempotency_key text NOT NULL,
  simulation_only boolean NOT NULL DEFAULT true,
  record_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS risk_events (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  kind text NOT NULL,
  status text NOT NULL CHECK (status IN ('detected', 'verifying', 'verified', 'paid')),
  occurred_at timestamptz NOT NULL,
  fingerprint text NOT NULL,
  payload jsonb NOT NULL,
  rule_version text,
  record_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, fingerprint)
);

CREATE TABLE IF NOT EXISTS withdrawal_status_events (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  withdrawal_request_id text NOT NULL REFERENCES withdrawal_requests(id) ON DELETE CASCADE,
  event_id text NOT NULL,
  provider_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('initiated', 'processing', 'completed', 'timeout', 'source-conflict')),
  asset text NOT NULL,
  network text NOT NULL,
  observed_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL,
  source_id text NOT NULL,
  source_name text NOT NULL,
  source_kind text NOT NULL,
  delay_minutes integer NOT NULL CHECK (delay_minutes >= 0),
  correlation_id text NOT NULL,
  signature_algorithm text NOT NULL,
  signature_key_id text NOT NULL,
  signature_value text NOT NULL,
  idempotency_key text NOT NULL,
  simulation_only boolean NOT NULL DEFAULT true,
  record_version integer NOT NULL DEFAULT 1,
  UNIQUE (organization_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS evidence_packets (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  event_id text NOT NULL REFERENCES risk_events(id) ON DELETE CASCADE,
  source_label text,
  observed_at timestamptz,
  evidence_hash text NOT NULL,
  fingerprint text NOT NULL,
  confidence numeric NOT NULL,
  verified boolean NOT NULL,
  rule_version text NOT NULL,
  consistency text NOT NULL CHECK (consistency IN ('consistent', 'conflicted', 'insufficient')),
  freshness text NOT NULL CHECK (freshness IN ('fresh', 'stale')),
  requires_review boolean NOT NULL,
  simulation_only boolean NOT NULL DEFAULT true,
  generated_at timestamptz NOT NULL,
  record_version integer NOT NULL DEFAULT 1,
  UNIQUE (organization_id, fingerprint)
);

CREATE TABLE IF NOT EXISTS evidence_sources (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  evidence_packet_id text NOT NULL REFERENCES evidence_packets(id) ON DELETE CASCADE,
  source_name text NOT NULL,
  source_kind text NOT NULL,
  source_status text NOT NULL CHECK (source_status IN ('healthy', 'stale', 'conflicted', 'unavailable')),
  observed_at timestamptz NOT NULL,
  latency_ms integer NOT NULL,
  normalized_value text NOT NULL,
  confidence numeric NOT NULL,
  record_version integer NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS claims (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  policy_id text NOT NULL REFERENCES policies(id) ON DELETE RESTRICT,
  event_id text NOT NULL REFERENCES risk_events(id) ON DELETE RESTRICT,
  status text NOT NULL CHECK (status IN ('open', 'review', 'verifying', 'approved', 'paid', 'rejected')),
  amount numeric NOT NULL,
  rule_version text NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  record_version integer NOT NULL DEFAULT 1,
  UNIQUE (organization_id, policy_id, event_id)
);

CREATE TABLE IF NOT EXISTS settlements (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  claim_id text NOT NULL REFERENCES claims(id) ON DELETE RESTRICT,
  amount numeric NOT NULL,
  currency text NOT NULL CHECK (currency = 'USDC'),
  status text NOT NULL CHECK (status IN ('simulated', 'pending', 'approved', 'paid', 'reversed')),
  settled_at timestamptz,
  record_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, claim_id)
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  key text NOT NULL,
  operation text NOT NULL,
  resource_type text NOT NULL,
  resource_id text NOT NULL,
  request_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  PRIMARY KEY (organization_id, key)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  action text NOT NULL,
  actor_id text,
  rule_version text,
  reason text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  at timestamptz NOT NULL,
  record_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_members_org ON members (organization_id);
CREATE INDEX IF NOT EXISTS idx_rules_org_product ON policy_rules (organization_id, product_id, version);
CREATE INDEX IF NOT EXISTS idx_policies_org_status ON policies (organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_withdrawals_org_requested ON withdrawal_requests (organization_id, requested_at DESC);
CREATE INDEX IF NOT EXISTS idx_withdrawal_events_org_observed ON withdrawal_status_events (organization_id, observed_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_org_occurred ON risk_events (organization_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_evidence_org_event ON evidence_packets (organization_id, event_id);
CREATE INDEX IF NOT EXISTS idx_evidence_sources_packet ON evidence_sources (organization_id, evidence_packet_id);
CREATE INDEX IF NOT EXISTS idx_claims_org_status ON claims (organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_settlements_org_status ON settlements (organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_org_entity_at ON audit_logs (organization_id, entity_type, entity_id, at DESC);

-- Defense in depth. The API must set LOCAL app.organization_id per transaction.
DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['members','policy_rules','policies','withdrawal_requests','risk_events','withdrawal_status_events','evidence_packets','evidence_sources','claims','settlements','idempotency_keys','audit_logs'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('DROP POLICY IF EXISTS %I_org_isolation ON %I', table_name, table_name);
    EXECUTE format('CREATE POLICY %I_org_isolation ON %I USING (organization_id = NULLIF(current_setting(''app.organization_id'', true), '''')) WITH CHECK (organization_id = NULLIF(current_setting(''app.organization_id'', true), ''''))', table_name, table_name);
  END LOOP;
END $$;

COMMIT;
