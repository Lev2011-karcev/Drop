package controllers

import (
	"drop/initializers"
	"drop/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetUserProfile(c *gin.Context) {
	UserID, exists := c.Get("userId")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "UserID not found in context"})
		return
	}
	var User models.UserProfile
	err := initializers.DB.Model(models.UserProfile{}).Where("userId = ?", UserID).First(&User).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"User Profile": User,
	})
}
