-- ============================================================
--  Nexus DB  –  v2  (DigiLocker-style NexID system)
--  Run:  mysql -u root -p < backend/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS nexus_db;
USE nexus_db;

-- Drop in reverse FK order so re-runs are clean
DROP TABLE IF EXISTS document_files;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS users;

-- ─── users ───────────────────────────────────────────────────
CREATE TABLE users (
  nexid         VARCHAR(20)  NOT NULL,          -- e.g. NX-2026-48392
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  phone         VARCHAR(20)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (nexid)
);

-- ─── documents ───────────────────────────────────────────────
CREATE TABLE documents (
  doc_id          VARCHAR(20)  NOT NULL,         -- e.g. DOC-A1B2C3D4
  nexid           VARCHAR(20)  NOT NULL,
  document_type   ENUM('Aadhaar','PAN','Passport','Driving License','Voter ID','Birth Certificate') NOT NULL,
  document_number VARCHAR(100) NOT NULL,
  issue_date      DATE,
  expiry_date     DATE,
  created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (doc_id),
  FOREIGN KEY (nexid) REFERENCES users(nexid) ON DELETE CASCADE
);

-- ─── document_files ──────────────────────────────────────────
CREATE TABLE document_files (
  file_id    VARCHAR(20)  NOT NULL,
  doc_id     VARCHAR(20)  NOT NULL,
  file_url   VARCHAR(500) NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (file_id),
  FOREIGN KEY (doc_id) REFERENCES documents(doc_id) ON DELETE CASCADE
);

SHOW TABLES;
SELECT 'Nexus DB v2 setup complete!' AS status;
