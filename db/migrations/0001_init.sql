CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  github_id     bigint UNIQUE NOT NULL,
  username      text UNIQUE NOT NULL,          -- public slug
  display_name  text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE platform_connections (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform      text NOT NULL,
  handle        text NOT NULL,
  trust_tier    text NOT NULL CHECK (trust_tier IN ('verified','public_unofficial','self_reported','link_only')),
  verified_at   timestamptz,
  is_public     boolean NOT NULL DEFAULT false, -- privacy: opt-in per platform
  UNIQUE (user_id, platform)
);

CREATE TABLE platform_snapshots (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid NOT NULL REFERENCES platform_connections(id) ON DELETE CASCADE,
  status        text NOT NULL CHECK (status IN ('ok','stale','error')),
  metrics       jsonb NOT NULL DEFAULT '{}',
  partial       boolean NOT NULL DEFAULT false,
  source_url    text NOT NULL,
  fetched_at    timestamptz NOT NULL,
  error         text
);
CREATE INDEX snapshots_latest ON platform_snapshots (connection_id, fetched_at DESC);

-- OAuth tokens: store ONLY encrypted (AES-256-GCM, key from TOKEN_ENCRYPTION_KEY).
CREATE TABLE oauth_tokens (
  connection_id uuid PRIMARY KEY REFERENCES platform_connections(id) ON DELETE CASCADE,
  ciphertext    bytea NOT NULL,
  scopes        text NOT NULL,
  updated_at    timestamptz NOT NULL DEFAULT now()
);
