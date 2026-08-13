package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func SignatureObj(c *gin.Context) {
	var body struct {
		Text string
	}
	if c.Bind(&body) != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to read body",
		})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"st	ring_to_sign": body.Text,
	})
}

// пока не нужен
