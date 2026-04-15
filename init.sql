-- CREATE TABLE seats (
-- id SERIAL PRIMARY KEY,
-- name VARCHAR(255),
-- isbooked INT DEFAULT 0
-- );
-- INSERT INTO seats (isbooked)
-- SELECT 0 FROM generate_series(1, 20);
SELECT * FROM users;

-- CREATE TABLE IF NOT EXISTS users (
-- 	id SERIAL PRIMARY KEY,
-- 	name VARCHAR(255) NOT NULL,
-- 	email VARCHAR(255) UNIQUE NOT NULL,
-- 	password_hash VARCHAR(255) NOT NULL
-- );

-- ALTER TABLE IF EXISTS users
-- ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);