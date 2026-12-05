-- A board someone joined through its id shows up on their own home page
-- too. Membership is keyed by the same anonymous browser id that owns
-- boards, so no accounts are involved.
CREATE TABLE IF NOT EXISTS board_members (
    board_id UUID NOT NULL REFERENCES boards(board_id) ON DELETE CASCADE,
    client_id VARCHAR(64) NOT NULL,
    display_name VARCHAR(40) NOT NULL DEFAULT '',
    joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (board_id, client_id)
);

CREATE INDEX IF NOT EXISTS board_members_client_idx ON board_members (client_id);