package controllers

import (
	"drop/initializers"
	"drop/models"
	"drop/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetUserProfile(c *gin.Context) {
	UserID, exists := c.Get("userId")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "UserID not found in context"})
		return
	}
	id, ok := UserID.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "UserID is not of type uint"})
		return
	}
	if services.CheckUserProfile(&id) {
		var User models.UserProfile
		err := initializers.DB.Model(models.UserProfile{}).Where("user_id = ?", UserID).First(&User).Error
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{})
			return
		}
		c.JSON(http.StatusOK, gin.H{
			"User Profile": User,
		})
	} else {
		c.JSON(http.StatusBadRequest, gin.H{
			"User Profile": nil,
		})
	}

}

func CreateUserProfile(c *gin.Context) {
	var profile models.UserProfile
	if err := c.ShouldBindJSON(&profile); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Cant read data",
		})
		return
	}
	UserID, exists := c.Get("userId")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "UserID not found in context"})
		return
	}
	id, ok := UserID.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "UserID is not of type uint"})
		return
	}
	if services.CheckUserProfile(&id) {
		c.JSON(http.StatusConflict, gin.H{
			"error": "Already have this User",
		})
		return
	} else {
		profile.UserID = id
		if err := services.CreateUserProfile(&profile); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to create UserProfile",
			})
			return
		}
		c.JSON(http.StatusCreated, gin.H{
			"message": "User profile created",
		})
	}
}

func UpdateUserProfile(c *gin.Context) {
	var profile models.UserProfile

	if err := c.ShouldBindJSON(&profile); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Cant read data",
		})
		return
	}

	UserID, exists := c.Get("userId")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "UserID not found in context",
		})
		return
	}

	id, ok := UserID.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "UserID is not of type uint",
		})
		return
	}

	var existingProfile models.UserProfile

	if err := initializers.DB.
		Where("user_id = ?", id).
		First(&existingProfile).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "User profile not found",
		})
		return
	}

	profile.UserID = id
	profile.ID = existingProfile.ID

	if err := initializers.DB.Save(&profile).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to update UserProfile",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "User profile updated",
	})
}
