DROP INDEX IF EXISTS boards_owner_id_idx;
ALTER TABLE boards DROP COLUMN IF EXISTS owner_id;