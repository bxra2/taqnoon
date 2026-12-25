CREATE TABLE IF NOT EXISTS publisher (
    id INTEGER PRIMARY KEY,
    publisherEn TEXT,
    publisherAr TEXT,
    publisherUrl TEXT
);

CREATE TABLE IF NOT EXISTS domain (
    id INTEGER PRIMARY KEY,
    domainAr TEXT NOT NULL,
    domainEn TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS glossary (
    id INTEGER PRIMARY KEY,
    glossaryEn TEXT,
    glossaryAr TEXT,
    glossaryUrl TEXT,
    publisher_id INTEGER REFERENCES publisher(id),
    domain_id INTEGER REFERENCES domain(id),
    license TEXT,
    image_url TEXT,
    book_url TEXT,
    wikidata_url TEXT,
    imported_at TEXT
);

CREATE TABLE IF NOT EXISTS term (
    id INTEGER PRIMARY KEY,
    glossary_id INTEGER REFERENCES glossary(id),
    english TEXT,
    arabic TEXT,
    french TEXT,
    german TEXT,
    term_url TEXT,
    description TEXT,
    description_norm TEXT,
    english_norm TEXT,
    arabic_norm TEXT,
    french_norm TEXT,
    german_norm TEXT
);

-- Search filters/sorts only on the _norm columns; indexes on the raw
-- display columns were unused dead weight (~60 MB) and are dropped.
DROP INDEX IF EXISTS idx_term_english;
DROP INDEX IF EXISTS idx_term_arabic;
DROP INDEX IF EXISTS idx_term_french;
DROP INDEX IF EXISTS idx_term_german;
-- Normalized columns store NULL when identical to the raw column (see
-- migrateNormDedup); read paths use COALESCE(x_norm, x), so the indexes
-- must be expression indexes on the same COALESCE. New names so the
-- IF NOT EXISTS guard never silently keeps an old column index.
DROP INDEX IF EXISTS idx_term_english_norm;
DROP INDEX IF EXISTS idx_term_arabic_norm;
CREATE INDEX IF NOT EXISTS idx_term_english_co ON term(COALESCE(english_norm, english));
CREATE INDEX IF NOT EXISTS idx_term_arabic_co ON term(COALESCE(arabic_norm, arabic));
CREATE INDEX IF NOT EXISTS idx_term_glossary_id ON term(glossary_id);
CREATE INDEX IF NOT EXISTS idx_glossary_publisher_id ON glossary(publisher_id);
CREATE INDEX IF NOT EXISTS idx_glossary_domain_id ON glossary(domain_id);

CREATE TABLE IF NOT EXISTS source_file (
    path TEXT PRIMARY KEY,
    file_hash TEXT NOT NULL,
    glossary_id INTEGER NOT NULL REFERENCES glossary(id) ON DELETE CASCADE,
    ingested_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_source_file_glossary_id ON source_file(glossary_id);

