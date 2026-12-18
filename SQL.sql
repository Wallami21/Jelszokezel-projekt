create table if not exists Jelszavak(
    id INTEGER PRIMARY KEY,
    email TEXT,
    nev TEXT,
    Jelszo TEXT,
    weboldal TEXT
);

CREATE TABLE if not exists mester (
  nev TEXT PRIMARY KEY,  -- csak egy sor létezhet
  jelszo_hash TEXT NOT NULL                       -- Argon2 hash
);

