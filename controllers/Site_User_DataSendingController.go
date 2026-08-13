package controllers

import (
	"drop/initializers"
	"drop/models"
	"encoding/json"
	"net/http"

	"github.com/centrifugal/centrifuge"
	"github.com/gin-gonic/gin"
)

func RequestData(c *gin.Context, node *centrifuge.Node) {

	var req struct {
		SitePublicKey []byte `json:"SitePublicKey" binding:"required"`
		Site_Title    string `json:"SiteTitle" binding:"required"`
		//RequestID     string   `json:"requestId" binding:"required"`
		Fields []string `json:"fields" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}
	Rreq := models.Request{SitePublicKey: req.SitePublicKey, Site_Title: req.Site_Title, Fields: req.Fields}
	initializers.DB.Create(&Rreq)

	payload, err := json.Marshal(Rreq)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}
	_, err = node.Publish(
		"user:"+string(req.SitePublicKey),
		payload,
	)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status": "ok",
	})
}

func ProvideData(c *gin.Context, node *centrifuge.Node) {
	var req struct {
		SitePublicKey []byte          `json:"sitePublicKey" binding:"required"`
		RequestID     uint            `json:"requestId" binding:"required"`
		Payload       json.RawMessage `json:"payload" binding:"required"`
		Signature     string          `json:"signature" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}
	message := map[string]any{
		"type":          "data_response",
		"requestId":     req.RequestID,
		"sitePublicKey": req.SitePublicKey,
		"payload":       req.Payload,
		"signature":     req.Signature,
	}

	payload, err := json.Marshal(message)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}
	_, err = node.Publish(
		"site:"+string(req.SitePublicKey),
		payload,
	)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}
	// Надо добввить проверку на наличие такого req_id в таблице
	result := initializers.DB.
		Where("id = ? AND site_public_key = ?",
			req.RequestID,
			req.SitePublicKey,
		).Delete(&models.Request{})
	if result.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": result.Error,
		})
	}
	c.JSON(http.StatusOK, gin.H{
		"status": "ok",
	})
}
