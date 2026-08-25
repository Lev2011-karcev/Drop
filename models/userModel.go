package models

import "gorm.io/gorm"

type Role_us string

const (
	RoleSite Role_us = "site"
	RoleUser Role_us = "user"
)

type User struct {
	gorm.Model
	Email     string `gorm:"unique"`
	Password  string
	PublicKey []byte `gorm:"type:bytea;not null"`
	Role      Role_us
}
