package services

import (
	"crypto/ed25519"
	"crypto/rand"
)

func CreateKeys() []byte {

	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		panic(err)
	}
	//privString := base64.StdEncoding.EncodeToString(privateKey)

	return publicKey

}
