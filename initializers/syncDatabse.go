package initializers

import "drop/models"

func SyncDatabse() {
	DB.AutoMigrate(&models.User{})
	DB.AutoMigrate(&models.Site{})
}
