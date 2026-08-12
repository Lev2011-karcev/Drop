package controllers

import (
	"drop/initializers"
	"drop/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func NewSite(c *gin.Context) {
	var body struct {
		UserID        uint
		Title         string
		PublicSiteKey []byte
	}
	if c.Bind(&body) != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to read body",
		})
		return
	}
	var count int64
	err := initializers.DB.Model(&models.Site{}).Where("Title = ?", body.Title).Count(&count).Error
	if err != nil {
		c.JSON(http.StatusConflict, gin.H{
			"error": "Already have site with this Title",
		})
	}
	if count > 0 {
		c.JSON(http.StatusConflict, gin.H{
			"error": "Already have site with this Title",
		})
	}

	site := models.Site{Title: body.Title, UserID: body.UserID, PublicSiteKey: body.PublicSiteKey}
	res := initializers.DB.Create(&site)
	if res.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to create User_site",
		})
	}
	c.JSON(http.StatusOK, gin.H{})
}
