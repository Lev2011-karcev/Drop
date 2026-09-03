package models

import "time"

type EmailCode struct {
	Email     string    `gorm:"type:varchar(255);not null;uniqueIndex"`
	Code      string    `gorm:"type:varchar(6);not null"`
	Used      bool      `gorm:"not null;default:false"`
	CreatedAt time.Time `gorm:"not null"`
}
