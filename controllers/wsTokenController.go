package controllers

import (
	"drop/initializers"
	"drop/models"
	"drop/services"
	"encoding/base64"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetWsToken(c *gin.Context) {
	userRaw, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "unauthorized",
		})
		return
	}

	user, ok := userRaw.(models.User)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "invalid user",
		})
		return
	}

	var body struct {
		Type string `json:"type"`
	}

	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "bad request",
		})
		return
	}

	switch body.Type {
	case "user":
		token, err := services.GenerateWsToken(
			string(user.ID),
			base64.StdEncoding.EncodeToString(user.PublicKey),
			"user",
		)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "failed to generate WS token",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"wsToken": token,
		})

	case "site":
		var siteOwner models.SiteOwner

		if err := initializers.DB.
			Where("email = ?", user.Email).
			First(&siteOwner).
			Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{
				"error": "access denied",
			})
			return
		}

		var site models.Site

		if err := initializers.DB.
			Where("user_id = ? AND title = ?", user.ID, siteOwner.Title).
			First(&site).
			Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{
				"error": "access denied",
			})
			return
		}

		token, err := services.GenerateWsToken(
			string(user.ID),
			base64.StdEncoding.EncodeToString(site.PublicSiteKey),
			"site",
		)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "failed to generate WS token",
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"wsToken": token,
		})

	default:
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid type",
		})
	}
}
