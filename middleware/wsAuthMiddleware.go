package middleware

import (
	"net/http"
	"os"

	"github.com/centrifugal/centrifuge"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func WsAuthMiddleware(c *gin.Context) {
	pubKey := c.Query("pubKey")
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
	var role string
	if claims, ok := token.Claims.(jwt.MapClaims); ok {

		roleVal, exists := claims["role"]
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Missing role claim"})
			return
		}
		var okType bool
		role, okType = roleVal.(string)
		if !okType {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Role claim is not a string"})
			return
		}
	}

	if role == "" || pubKey == "" {
		c.AbortWithStatusJSON(http.StatusBadRequest, gin.H{
			"error": "Missing required data: pubKey must be in query, role must be in JWT",
		})
		return
	}
	cred := &centrifuge.Credentials{
		UserID: pubKey,
		Info:   []byte(`{"role":"` + role + `"}`),
	}
	ctx := centrifuge.SetCredentials(c.Request.Context(), cred)
	c.Request = c.Request.WithContext(ctx)
	c.Next()
}
