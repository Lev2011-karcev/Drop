package controllers

import (
	"drop/initializers"
	"drop/models"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func NewSite(c *gin.Context) {
	var body struct {
		Title         string
		PublicSiteKey []byte
	}
	if c.Bind(&body) != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to read body",
		})
		return
	}
	var UserID uint

	tokenString, err := c.Cookie("Authorization")
	if err != nil {
		c.AbortWithStatus(http.StatusUnauthorized)
		return
	}
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (any, error) {

		return []byte(os.Getenv("SecretJWT")), nil
	}, jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}))
	if err != nil {
		c.AbortWithStatus(http.StatusUnauthorized)
		return
	}
	if claims, ok := token.Claims.(jwt.MapClaims); ok {
		userid, exists := claims["userID"]
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Missing userID claim",
			})
			return
		}

		userIDFloat, ok := userid.(float64)
		if !ok {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid userID claim",
			})
			return
		}

		UserID = uint(userIDFloat)
	}
	var count int64
	res := initializers.DB.Model(&models.Site{}).Where("user_id = ? AND title = ?", UserID, body.Title).Count(&count).Error
	if res != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Database error",
		})
		return
	}
	if count > 0 {
		c.JSON(http.StatusConflict, gin.H{
			"error": "Already have site with this Title",
		})
		return
	}

	site := models.Site{Title: body.Title, UserID: UserID, PublicSiteKey: body.PublicSiteKey}
	result := initializers.DB.Create(&site)
	if result.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to create User_site",
		})
		return
	}
	c.JSON(http.StatusOK, gin.H{})
}
