package models

import (
	"time"
	"gorm.io/gorm"
)

type StateReq string

const (
	Pending   StateReq = "pending"
	Fulfilled StateReq = "fulfilled"
	Declined  StateReq = "declined"
)

type Request struct {
	ID            uint      `gorm:"primaryKey"`
	SitePublicKey []byte    `gorm:"type:bytea;not null"`
	Site_Title    string
	State         StateReq  `json:"state"`
	Fields        []string  `gorm:"serializer:json" json:"fields"`
	UpdatedAt     time.Time `json:"updatedAt"`
	DeletedAt     gorm.DeletedAt
}