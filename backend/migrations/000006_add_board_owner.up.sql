-- Boards are grouped by the browser that created them so one person's
-- dashboard never lists somebody else's boards. The id is a client-
-- generated string, not a user account: this app has no auth.
ALTER TABLE boards ADD COLUMN IF NOT EXISTS owner_id VARCHAR(64);
CREATE INDEX IF NOT EXISTS boards_owner_id_idx ON boards (owner_id);