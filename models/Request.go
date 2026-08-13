package models

type Request struct {
	ID            uint   `gorm:"primaryKey"`
	SitePublicKey []byte `gorm:"type:bytea;not null"`
	Site_Title    string
	//RequestID     string   `json:"requestId" binding:"required"`
	Fields []string
}
