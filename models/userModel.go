package models

import "gorm.io/gorm"

type User struct {
	gorm.Model
	Email     string `gorm:"unique"`
	Password  string
	PublicKey []byte `gorm:"type:bytea;not null"`
}
