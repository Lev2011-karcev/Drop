package models

import "gorm.io/gorm"

type UserProfile struct {
	gorm.Model
	UserID    uint `gorm:"uniqueIndex;not null" json:"-"`
	FirstName string
	LastName  string
	Email     string
	Phone     string
	Addres    string
	City      string
	Country   string
	BirthDate string
}
