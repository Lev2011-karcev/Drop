package controllers

import (
	"drop/initializers"
	"drop/models"
	"drop/services"
	"encoding/base64"
	"net/http"
	"strconv"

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

	// Корректное преобразование uint в строку (например, 6 -> "6", а не "\x06")
	userIDStr := strconv.FormatUint(uint64(user.ID), 10)

	switch body.Type {
	case "user":
		token, err := services.GenerateWsToken(
			userIDStr,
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
		var site models.Site
		if err := initializers.DB.
			Where("user_id = ?", user.ID).
			Order("id DESC").
			First(&site).
			Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{
				"error": "access denied: no site found for this user",
			})
			return
		}
		token, err := services.GenerateWsToken(
			userIDStr,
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