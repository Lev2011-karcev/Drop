package services

import (
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type WsClaims struct {
	UserID string `json:"user_id"`
	PubKey string `json:"pub_key"`
	Role   string `json:"role"`
	Type   string `json:"type"`
	jwt.RegisteredClaims
}

func GenerateWsToken(userID string, pubKey string, role string) (string, error) {
	claims := WsClaims{
		UserID: userID,
		PubKey: pubKey,
		Role:   role,
		Type:   "ws",
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(10 * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Subject:   userID,
		},
	}

	token := jwt.NewWithClaims(
		jwt.SigningMethodHS256,
		claims,
	)

	return token.SignedString([]byte(os.Getenv("SecretJWT")))
}
