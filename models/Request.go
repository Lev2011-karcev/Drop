package models

import (
	"time"

	"gorm.io/gorm"
)

type StateReq string

const (
	Pending   StateReq = "pending"
	Fulfilled StateReq = "fulfilled"
)

type Request struct {
	ID            uint   `gorm:"primaryKey"`
	SitePublicKey []byte `gorm:"type:bytea;not null"`
	Site_Title    string
	State         StateReq
	//RequestID     string   `json:"requestId" binding:"required"`
	Fields    []string `gorm:"serializer:json"`
	UpdatedAt time.Time
	DeletedAt gorm.DeletedAt
}
