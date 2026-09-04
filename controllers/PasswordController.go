package controllers

import (
	"crypto/rand"
	"drop/initializers"
	"drop/models"
	"drop/services"
	"math/big"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

func ForgotPassword(c *gin.Context) {
	var requestBody struct {
		Email string `json:"email" binding:"required,email"`
	}

	if err := c.BindJSON(&requestBody); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid email format"})
		return
	}

	userEmail := requestBody.Email
	code, err := rand.Int(rand.Reader, big.NewInt(1000000))
	if err != nil {
		c.AbortWithStatus(http.StatusInternalServerError)
	}
	err = services.SendCode(c, userEmail, code.String())
	if err != nil {
		c.JSON(500, gin.H{
			"error": "failed to send code to email",
		})
	}
	mail := models.EmailCode{Email: userEmail, Code: code.String()}
	err = initializers.DB.Create(&mail).Error
	if err != nil {
		c.JSON(500, gin.H{
			"error": "failed to create email code",
		})
	}
	c.JSON(200, gin.H{
		"message": "code sent",
	})
}

func CheckEmailCodeAndChangePassword(c *gin.Context) {
	var requestBody struct {
		Email    string `json:"email" binding:"required,email"`
		Code     string `json:"code" binding:"required"`
		Password string `json:"password" binding:"required,min=6"`
	}
	if err := c.BindJSON(&requestBody); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}
	var emailCode models.EmailCode
	err := initializers.DB.Where("email = ? AND code = ?", requestBody.Email, requestBody.Code).First(&emailCode).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid email or code"})
		return
	}
	if time.Since(emailCode.CreatedAt) > 15*time.Minute {
		initializers.DB.Delete(&emailCode)
		c.JSON(http.StatusBadRequest, gin.H{"error": "code has expired"})
		return
	}
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(requestBody.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to hash password"})
		return
	}
	err = initializers.DB.Model(&models.User{}).Where("email = ?", requestBody.Email).Update("password", string(hashedPassword)).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update password"})
		return
	}
	initializers.DB.Delete(&emailCode)

	c.JSON(http.StatusOK, gin.H{"message": "password changed successfully"})
}
