package models

type Site struct {
	ID            uint   `gorm:"primaryKey"`
	Title         string `gorm:"unique"`
	UserID        uint   `gorm:"primaryKey; not null"`
	PublicSiteKey []byte `gorm:"type:bytea;not null"`
}
