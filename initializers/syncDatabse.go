package initializers

import "drop/models"

func SyncDatabse() {
	DB.AutoMigrate(&models.User{})
	DB.AutoMigrate(&models.Site{})
	DB.AutoMigrate(&models.Request{})
	DB.AutoMigrate(&models.UserProfile{})
	DB.AutoMigrate(&models.EmailCode{})
	DB.AutoMigrate(&models.SiteOwner{})
}
