package controllers

import (
	"bytes"
	"crypto/ed25519"
	"drop/initializers"
	"drop/models"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/centrifugal/centrifuge"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type MessageToVerify struct {
	Payload       any             `json:"payload"`
	RequestID     uint            `json:"requestId"`
	SitePublicKey json.RawMessage `json:"sitePublicKey"`
}

func RequestData(c *gin.Context, node *centrifuge.Node) {

	var req struct {
		SitePublicKey []byte   `json:"SitePublicKey" binding:"required"`
		Site_Title    string   `json:"SiteTitle" binding:"required"`
		Fields        []string `json:"fields" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	var checkPovtorka models.Request
	err := initializers.DB.Where("site_public_key = ? AND state = ?", req.SitePublicKey, models.Pending).First(&checkPovtorka).Error
	if err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Request is already pending",
		})
		return
	}
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	Rreq := models.Request{SitePublicKey: req.SitePublicKey, Site_Title: req.Site_Title, Fields: req.Fields, State: models.Pending}
	initializers.DB.Create(&Rreq)

	payload, err := json.Marshal(Rreq)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	var site models.Site
	err = initializers.DB.Where("public_site_key = ?", req.SitePublicKey).First(&site).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Site not found",
		})
		return
	}

	var user models.User
	err = initializers.DB.First(&user, "id = ?", site.UserID).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "User not found",
		})
		return
	}

	_, err = node.Publish(
		"user:"+base64.StdEncoding.EncodeToString(user.PublicKey),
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

func CompleteReq(db *gorm.DB, id uint) error {
	res := db.Model(&models.Request{}).
		Where("id = ? AND state = ?", id, models.Pending).
		Update("state", models.Fulfilled)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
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
	var request_mel models.Request
	res := initializers.DB.First(&request_mel, "id = ?", req.RequestID)
	if res.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Request not found",
		})
		return
	}
	var payloadMap map[string]any
	if err := json.Unmarshal(req.Payload, &payloadMap); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid payload format",
		})
		return
	}
	allowedFields := make(map[string]bool)
	for _, field := range request_mel.Fields {
		allowedFields[field] = true
	}
	for key := range payloadMap {
		if !allowedFields[key] {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Invalid payload too much info",
			})
			return
		}
	}
	if !bytes.Equal(req.SitePublicKey, request_mel.SitePublicKey) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Site Public key wrong",
		})
		return
	}
	var site models.Site
	res = initializers.DB.First(&site, "public_site_key = ?", request_mel.SitePublicKey)

	if res.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Site not found",
		})
		return
	}
	var user models.User
	res = initializers.DB.First(&user, "id = ?", site.UserID)
	if res.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "User not found",
		})
		return
	}

	signature, err := base64.StdEncoding.DecodeString(req.Signature)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Signature is invalid",
		})
		return
	}

	messageToSign := MessageToVerify{
		RequestID:     req.RequestID,
		SitePublicKey: req.SitePublicKey,
		Payload:       req.Payload,
	}

	messageBytes, err := json.Marshal(messageToSign)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Failed to create message",
		})
		return
	}
	if !ed25519.Verify(user.PublicKey, messageBytes, signature) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid signature",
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
	err = CompleteReq(initializers.DB, req.RequestID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to update request status: " + err.Error(),
		})
		return
	}
	_, err = node.Publish(
		"site:"+base64.StdEncoding.EncodeToString(req.SitePublicKey),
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
