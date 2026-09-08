package middleware

import (
	"encoding/json"
	"net/http"
	"os"

	"drop/services"

	"github.com/centrifugal/centrifuge"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func WsAuthMiddleware(c *gin.Context) {
	wsTokenString := c.Query("token")

	if wsTokenString == "" {
		c.AbortWithStatusJSON(
			http.StatusUnauthorized,
			gin.H{"error": "Missing WS token"},
		)
		return
	}

	token, err := jwt.ParseWithClaims(
		wsTokenString,
		&services.WsClaims{},
		func(token *jwt.Token) (any, error) {
			return []byte(os.Getenv("SecretJWT")), nil
		},
		jwt.WithValidMethods(
			[]string{jwt.SigningMethodHS256.Alg()},
		),
	)

	if err != nil {
		c.AbortWithStatusJSON(
			http.StatusUnauthorized,
			gin.H{"error": "Invalid WS token"},
		)
		return
	}

	wsClaims, ok := token.Claims.(*services.WsClaims)
	if !ok {
		c.AbortWithStatusJSON(
			http.StatusUnauthorized,
			gin.H{"error": "Invalid WS claims"},
		)
		return
	}

	if wsClaims.Type != "ws" {
		c.AbortWithStatusJSON(
			http.StatusUnauthorized,
			gin.H{"error": "Invalid token type"},
		)
		return
	}

	if wsClaims.UserID == "" {
		c.AbortWithStatusJSON(
			http.StatusUnauthorized,
			gin.H{"error": "Missing user_id"},
		)
		return
	}

	if wsClaims.PubKey == "" {
		c.AbortWithStatusJSON(
			http.StatusUnauthorized,
			gin.H{"error": "Missing pub_key"},
		)
		return
	}

	if wsClaims.Role != "user" && wsClaims.Role != "site" {
		c.AbortWithStatusJSON(
			http.StatusUnauthorized,
			gin.H{"error": "Invalid role"},
		)
		return
	}

	info, err := json.Marshal(map[string]string{
		"role":   wsClaims.Role,
		"pubKey": wsClaims.PubKey,
	})

	if err != nil {
		c.AbortWithStatus(http.StatusInternalServerError)
		return
	}

	cred := &centrifuge.Credentials{
		UserID: wsClaims.UserID,
		Info:   info,
	}

	ctx := centrifuge.SetCredentials(
		c.Request.Context(),
		cred,
	)

	c.Request = c.Request.WithContext(ctx)

	c.Next()
}
