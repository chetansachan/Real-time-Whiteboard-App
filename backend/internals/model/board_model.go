package model

import (
	"time"

	"github.com/google/uuid"
)

type Page struct {
	PageID   uuid.UUID `json:"pageId"`
	Name     string    `json:"name"`
	Elements []Element `json:"elements"`
}

type Board struct {
	BoardID   uuid.UUID  `json:"boardId"`
	Title     string     `json:"title"`
	// OwnerID is the browser identity that created the board. It only
	// scopes the dashboard listing; anyone with the id can still open
	// and collaborate on the board.
	OwnerID   string     `json:"ownerId,omitempty"`
	Pages     []Page     `json:"pages"`
	CreatedAt time.Time  `json:"createdAt"`
	UpdatedAt *time.Time `json:"updatedAt,omitempty"`
}

type Boards struct {
	Boards []Board `json:"boards"`
}
