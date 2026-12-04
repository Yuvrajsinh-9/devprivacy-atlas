-- Privacy Law Atlas — production schema (PostgreSQL 15+ with pgvector)
-- Mirrors the normalized model used by the static seed build (js/data/*.js).
-- Every published claim points to a source; every change is versioned and audited.

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE law_status    AS ENUM ('in-force','phasing-in','adopted','proposed','lapsed','repealed','being-replaced');
CREATE TYPE review_status AS ENUM ('draft','in-review','verified','needs-update');
CREATE TYPE source_tier   AS ENUM ('1','2','3','4');   -- 1 primary law · 2 official guidance · 3 tracker · 4 secondary/lead

CREATE TABLE jurisdiction (
  id              text PRIMARY KEY,                 -- 'IN', 'EU', 'US-CA'
  iso_code        text NOT NULL,
  name            text NOT NULL,
  region          text NOT NULL,
  legal_system    text,
  currency        text,
  parent_id       text REFERENCES jurisdiction(id), -- DE → EU, US-CA → US
  status          law_status NOT NULL,
  applicability   jsonb NOT NULL,                   -- encoded rules: kind, reach, thresholds
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE source (
  id              text PRIMARY KEY,
  tier            source_tier NOT NULL,
  publisher       text NOT NULL,
  title           text NOT NULL,
  doc_type        text NOT NULL,                    -- legal-text | guidance | index | lead
  url             text NOT NULL,
  language        text DEFAULT 'en',
  is_official_translation boolean DEFAULT false,
  published_on    date,
  retrieved_at    timestamptz,                      -- evidence snapshot capture time
  sha256          text,                             -- hash of the stored snapshot
  snapshot_key    text                              -- object-storage key for raw HTML/PDF (immutable)
);

CREATE TABLE law (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jurisdiction_id text NOT NULL REFERENCES jurisdiction(id),
  title           text NOT NULL,
  short_name      text,
  official_number text,
  kind            text NOT NULL,                    -- statute | regulation | directive | amendment | proposal
  status          law_status NOT NULL,
  enacted_on      date,
  effective_on    date,
  language        text,
  source_id       text NOT NULL REFERENCES source(id),
  related_law_id  uuid REFERENCES law(id),          -- e.g. UK GDPR 'shared origin' EU GDPR
  relation        text
);

CREATE TABLE amendment (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  law_id          uuid REFERENCES law(id),
  jurisdiction_id text NOT NULL REFERENCES jurisdiction(id),
  event_date      date NOT NULL,
  kind            text NOT NULL,                    -- enacted | effective | amendment | rules | guidance | proposal | enforcement
  title           text NOT NULL,
  affected_provisions text[],
  summary         text,
  source_id       text NOT NULL REFERENCES source(id)
);

CREATE TABLE regulator (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jurisdiction_id text NOT NULL REFERENCES jurisdiction(id),
  name            text NOT NULL,
  powers          text,
  url             text NOT NULL,
  complaint_url   text
);

CREATE TABLE topic (                                 -- requirement taxonomy
  key             text PRIMARY KEY,                 -- lawfulBasis, breach, transfers ...
  label           text NOT NULL,
  grp             text NOT NULL
);

CREATE TABLE requirement (                           -- Jurisdiction × Topic, versioned
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jurisdiction_id text NOT NULL REFERENCES jurisdiction(id),
  topic_key       text NOT NULL REFERENCES topic(key),
  version         int  NOT NULL DEFAULT 1,
  summary         text,                             -- NULL = "no specific requirement identified"
  applicable_roles text[] DEFAULT '{controller,processor}',
  exceptions      text,
  severity        text,
  source_id       text REFERENCES source(id),
  pinpoint        text,                             -- 'Art. 33', 's. 8(6); Rule 7'
  is_current      boolean DEFAULT true,
  UNIQUE (jurisdiction_id, topic_key, version)
);

CREATE TABLE individual_right (
  jurisdiction_id text REFERENCES jurisdiction(id),
  right_code      text NOT NULL,                    -- access, erase, port, optout_sale ...
  deadline        text,
  source_id       text REFERENCES source(id),
  pinpoint        text,
  PRIMARY KEY (jurisdiction_id, right_code)
);

CREATE TABLE sector_rule (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jurisdiction_id text NOT NULL REFERENCES jurisdiction(id),
  trigger_sectors text[],
  trigger_data    text[],
  title           text NOT NULL,
  summary         text NOT NULL,
  source_id       text NOT NULL REFERENCES source(id),
  pinpoint        text
);

CREATE TABLE checklist_control (
  topic_key       text PRIMARY KEY REFERENCES topic(key),
  control         text NOT NULL,
  evidence        text NOT NULL,
  owner           text NOT NULL,
  risk            text NOT NULL
);

CREATE TABLE review (                                -- freshness is a first-class field
  jurisdiction_id text PRIMARY KEY REFERENCES jurisdiction(id),
  status          review_status NOT NULL DEFAULT 'draft',
  drafted_at      date,
  last_reviewed_at date,
  next_review_due date NOT NULL,
  reviewer_id     uuid
);

-- Legal text chunked by article/section (never arbitrary token windows) for RAG
CREATE TABLE source_chunk (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id       text NOT NULL REFERENCES source(id),
  provision       text NOT NULL,                    -- 'Art. 33(1)'
  heading         text,
  body            text NOT NULL,
  approved        boolean DEFAULT false,            -- only approved chunks are retrievable
  embedding       vector(1024)
);
CREATE INDEX ON source_chunk USING hnsw (embedding vector_cosine_ops) WHERE approved;

-- Change detection → human review queue
CREATE TABLE change_proposal (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jurisdiction_id text REFERENCES jurisdiction(id),
  detected_by     text NOT NULL,                    -- hash-diff | rss | sitemap | ai-research (e.g. Perplexity Sonar)
  lead_url        text,
  proposed_diff   jsonb NOT NULL,
  supporting_source_id text REFERENCES source(id),  -- must be Tier 1/2 before approval
  state           text NOT NULL DEFAULT 'open',     -- open | approved | rejected
  created_at      timestamptz DEFAULT now()
);

-- Audit trail: who changed what, when, why, and on which source
CREATE TABLE audit_log (
  id              bigserial PRIMARY KEY,
  actor_id        uuid,
  entity          text NOT NULL,
  entity_id       text NOT NULL,
  action          text NOT NULL,
  reason          text,
  source_id       text REFERENCES source(id),
  before          jsonb,
  after           jsonb,
  at              timestamptz DEFAULT now()
);
