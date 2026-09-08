package models

import "gorm.io/gorm"

type SiteOwner struct {
	gorm.Model
	Email    string `gorm:"unique"`
	Password string
	Title    string `gorm:"unique"`
}
