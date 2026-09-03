package models

import "time"

type EmailCode struct {
	ID        uint   `gorm:"primarykey"`
	Email     string `gorm:"index"`
	Code      string
	CreatedAt time.Time
	UpdatedAt time.Time
}
