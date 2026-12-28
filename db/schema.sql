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
  assigned_to INT UNSIGNED NULL,
  assigned_at DATETIME NULL,
  UNIQUE KEY reference (reference),
  UNIQUE KEY submission_key (submission_key),
  KEY listing (kind, status, created_at),
  KEY created (created_at),
  KEY assigned (assigned_to, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Short-lived counters for spam and login limits. Holds hashed addresses and emails, never raw ones.
CREATE TABLE IF NOT EXISTS rate_hits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  scope VARCHAR(20) NOT NULL,
  who CHAR(64) NOT NULL,
  at DATETIME NOT NULL,
  KEY lookup (scope, who, at),
  KEY at (at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Everyone who can sign in. role: admin, staff, editor or agent. See lib/roles.ts for what each may do.
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) NOT NULL,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NOT NULL DEFAULT '',
  role VARCHAR(10) NOT NULL,
  status VARCHAR(12) NOT NULL,
  password_hash VARCHAR(200) NULL,
  created_at DATETIME NOT NULL,
  verified_at DATETIME NULL,
  decided_at DATETIME NULL,
  decided_by INT UNSIGNED NULL,
  last_login_at DATETIME NULL,
  UNIQUE KEY email (email),
  KEY listing (role, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- An agent can only be given requests from places where staff have checked their licence.
CREATE TABLE IF NOT EXISTS agent_licences (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  country CHAR(2) NOT NULL,
  region VARCHAR(60) NOT NULL,
  number VARCHAR(60) NOT NULL,
  checked_at DATETIME NULL,
  checked_by INT UNSIGNED NULL,
  UNIQUE KEY place (user_id, country, region),
  KEY by_place (country, region)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Holds hashes, so a copy of this table can't be used to sign in or open an emailed link.
CREATE TABLE IF NOT EXISTS sessions (
  id CHAR(64) NOT NULL PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  KEY user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tokens (
  id CHAR(64) NOT NULL PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  purpose VARCHAR(10) NOT NULL,
  expires_at DATETIME NOT NULL,
  KEY user (user_id, purpose)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- What happened to each request, seen by staff and by the agent it is assigned to.
CREATE TABLE IF NOT EXISTS request_events (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  submission_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  who VARCHAR(160) NOT NULL,
  what VARCHAR(200) NOT NULL,
  note TEXT NULL,
  created_at DATETIME NOT NULL,
  KEY request (submission_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Website text edited in the staff area. Anything not here uses the wording in the code.
CREATE TABLE IF NOT EXISTS content (
  section VARCHAR(60) NOT NULL PRIMARY KEY,
  value LONGTEXT NOT NULL,
  updated_at DATETIME NOT NULL,
  updated_by INT UNSIGNED NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- What an agent wants clients to see. `draft` waits for an admin. `live` is the approved copy on the website.
CREATE TABLE IF NOT EXISTS agent_profiles (
  user_id INT UNSIGNED NOT NULL PRIMARY KEY,
  draft LONGTEXT NULL,
  sent_at DATETIME NULL,
  returned VARCHAR(500) NULL,
  live LONGTEXT NULL,
  live_at DATETIME NULL,
  live_by INT UNSIGNED NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
