-- ── Extensions ────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Users ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(150) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Persons ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS persons_to_pray (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name         VARCHAR(150) NOT NULL,
    description  TEXT,
    avatar_color VARCHAR(7)   NOT NULL DEFAULT '#6366f1',
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_persons_user ON persons_to_pray(user_id);

-- ── Reasons ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reasons_to_pray (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id   UUID         NOT NULL REFERENCES persons_to_pray(id) ON DELETE CASCADE,
    title       VARCHAR(150) NOT NULL,
    description TEXT,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reasons_person ON reasons_to_pray(person_id);

-- ── Prayers ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS prayers (
    id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id   UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    person_id UUID        NOT NULL REFERENCES persons_to_pray(id) ON DELETE CASCADE,
    reason_id UUID        REFERENCES reasons_to_pray(id) ON DELETE SET NULL,
    notes     TEXT,
    prayed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prayers_user   ON prayers(user_id);
CREATE INDEX IF NOT EXISTS idx_prayers_person ON prayers(person_id);

-- ── updated_at trigger ────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

CREATE TRIGGER trg_persons_updated_at
    BEFORE UPDATE ON persons_to_pray FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

CREATE TRIGGER trg_reasons_updated_at
    BEFORE UPDATE ON reasons_to_pray FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
