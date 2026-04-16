-- Schema: gamified leaderboard app (MariaDB 10.5+)

CREATE DATABASE IF NOT EXISTS game_app
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE game_app;

CREATE TABLE IF NOT EXISTS users (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username   VARCHAR(64)     NOT NULL,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS scores (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    BIGINT UNSIGNED NOT NULL,
  value      INT             NOT NULL,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),

  CONSTRAINT fk_scores_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE,

  -- Covering index: leaderboard groups by user_id and aggregates value + created_at.
  -- Keeps all three columns so the query resolves from the index alone.
  INDEX idx_scores_user_value_created (user_id, value, created_at)
) ENGINE=InnoDB;
