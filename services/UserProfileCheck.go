package services

import (
	"drop/initializers"
	"drop/models"
)

func CheckUserProfile(UserId *uint) bool {
	var UserProfile models.UserProfile
	err := initializers.DB.Where("user_id = ?", UserId).First(&UserProfile).Error
	if err != nil {
		return false
	}
	if UserProfile.ID == 0 {
		return false
	}
	return true
}

func CreateUserProfile(pr *models.UserProfile) error {
	res := initializers.DB.Create(pr)
	return res.Error
}
