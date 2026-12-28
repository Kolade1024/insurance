-- Everora Life database. Safe to run more than once. Works on MySQL 8 and MariaDB 10.
CREATE TABLE IF NOT EXISTS submissions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(20) NOT NULL,
  submission_key CHAR(36) NOT NULL,
  kind VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new',
  name VARCHAR(160) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40) NOT NULL DEFAULT '',
  country CHAR(2) NOT NULL,
  region VARCHAR(60) NOT NULL,
  answers LONGTEXT NOT NULL,
  cv_file CHAR(36) NULL,
  cv_name VARCHAR(200) NULL,
  cv_type VARCHAR(4) NULL,
  staff_note TEXT NULL,
  is_test TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  confirmed_at DATETIME NULL,
  notified_at DATETIME NULL,
  UNIQUE KEY reference (reference),
  UNIQUE KEY submission_key (submission_key),
  KEY listing (kind, status, created_at),
  KEY created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Short-lived counters for spam and login limits. Holds hashed addresses, never raw ones.
CREATE TABLE IF NOT EXISTS rate_hits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  scope VARCHAR(20) NOT NULL,
  who CHAR(64) NOT NULL,
  at DATETIME NOT NULL,
  KEY lookup (scope, who, at),
  KEY at (at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
