package controllers

import (
	"drop/initializers"
	"drop/models"
	"encoding/base64"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

func SignUp(c *gin.Context) {
	var body struct {
		Email     string `json:"email" binding:"required,email"`
		Password  string `json:"password" binding:"required,min=6"`
		PublicKey []byte `json:"publicKey" binding:"required"`
		Role      models.Role_us
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to read body: " + err.Error()})
		return
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(body.Password), 10)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to read body",
		})
		return
	}
	user := models.User{Email: body.Email, Password: string(hash), PublicKey: body.PublicKey, Role: body.Role}
	result := initializers.DB.Create(&user)
	if result.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to create user",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{})
}

type Role string

const (
	RoleSite Role = "site"
	RoleUser Role = "user"
)

func Login(c *gin.Context) {
	var body struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required,min=6"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to read body: " + err.Error(),
		})
		return
	}
	var user models.User
	initializers.DB.First(&user, "email = ?", body.Email)
	if user.ID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid email or password",
		})
		return
	}
	err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(body.Password))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid email or password",
		})
		return
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"userID": user.ID,
		"role":   user.Role,
		"sub":    user.ID,
		"exp":    time.Now().Add(time.Hour * 24 * 30).Unix(),
	})
	tokenString, err := token.SignedString([]byte(os.Getenv("SecretJWT")))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid to create token",
		})
		return
	}

	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie("Authorization", tokenString, 3600*24*30, "", "", false, true)
	c.JSON(http.StatusOK, gin.H{
		"email":  user.Email,
		"PubKey": user.PublicKey,
		"role":   user.Role,
	})
}

func Validate(c *gin.Context) {
	rawUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in context"})
		return
	}
	user, ok := rawUser.(models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user type"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"id":     user.ID,
		"email":  user.Email,
		"role":   user.Role,
		"pubKey": user.PublicKey,
	})
}

func GetPublicKey(c *gin.Context) {
	email := c.Query("email")
	if email == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to read body",
		})
		return
	}

	
	// var PubKey []byte
	// err := initializers.DB.Model(&models.User{}).
	// 	Where("email = ?", email).
	// 	Pluck("public_key", &PubKey).Error
	// if err != nil {
	// 	c.JSON(http.StatusNotFound, gin.H{
	// 		"error": "Not found public key for this Email",
	// 	})
	// }
	// c.JSON(http.StatusOK, gin.H{
	// 	"PublicKey": PubKey,
	// })

	var user models.User
	err := initializers.DB.Select("public_key").Where("email = ?", email).First(&user).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Not found public key for this Email",
		})
		return 
	}

	pubKeyBase64 := base64.StdEncoding.EncodeToString(user.PublicKey)

	c.JSON(http.StatusOK, gin.H{
		"PublicKey": pubKeyBase64,
	})
}

func LogOut(c *gin.Context) {
	c.SetCookie("Authorization", "", -1, "", "", false, true)
	c.JSON(http.StatusOK, gin.H{"status": "logged out"})
}

type SRM struct {
	PSK   []byte
	Title string
}

func LastMonthRequests(c *gin.Context) {
	email := c.Query("email")
	if email == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "failed to read email",
		})
		return
	}
	var userId uint
	res := initializers.DB.Model(&models.User{}).Select("id").Where("email = ?", email).Take(&userId).Error
	if res != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "failed to search user",
		})
		return
	}
	var UserSites []SRM
	res = initializers.DB.Model(&models.Site{}).Select("public_site_key, title").Where("user_id = ?", userId).Scan(&UserSites).Error
	if res != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "failed to search site title",
		})
		return
	}
	var Requests []models.Request
	for _, title := range UserSites {
		var req models.Request
		res = initializers.DB.Model(&models.Request{}).Where("site_title = ? AND site_public_key = ?", title.Title, title.PSK).First(&req).Error
		if res != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "failed to search that site req",
				"site":  title.Title,
			})
		}
		Requests = append(Requests, req)
	}

	c.JSON(http.StatusOK, gin.H{
		"Requests": Requests,
	})
}

func GetSites(c *gin.Context) {
	rawUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found in context"})
		return
	}
	user, ok := rawUser.(models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user type"})
		return
	}

	var sites []models.Site
	err := initializers.DB.Where("user_id = ?", user.ID).Find(&sites).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch sites"})
		return
	}

	type SiteResponse struct {
		Title         string           `json:"title"`
		PublicSiteKey string           `json:"publicSiteKey"`
		Requests      []models.Request `json:"requests"`
	}

	var response []SiteResponse
	for _, site := range sites {
		var requests []models.Request
		initializers.DB.Where("site_public_key = ?", site.PublicSiteKey).
			Order("updated_at DESC").
			Limit(10).
			Find(&requests)

		response = append(response, SiteResponse{
			Title:         site.Title,
			PublicSiteKey: base64.StdEncoding.EncodeToString(site.PublicSiteKey),
			Requests:      requests,
		})
	}

	c.JSON(http.StatusOK, gin.H{"sites": response})
}