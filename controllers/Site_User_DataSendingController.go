package controllers

import (
	"crypto/ed25519"
	"drop/initializers"
	"drop/models"
	"encoding/base64"
	"encoding/json"
	"net/http"

	"github.com/centrifugal/centrifuge"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type MessageToVerify struct {
	Payload       json.RawMessage `json:"payload"`
	RequestID     uint            `json:"requestId"`
	SitePublicKey []byte          `json:"sitePublicKey"`
}

func RequestData(c *gin.Context, node *centrifuge.Node) {
	var req struct {
		SitePublicKey []byte   `json:"SitePublicKey" binding:"required"`
		Fields        []string `json:"fields" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var site models.Site
	if err := initializers.DB.Where("public_site_key = ?", req.SitePublicKey).First(&site).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Site not found"})
		return
	}

	reqModel := models.Request{
		SitePublicKey: req.SitePublicKey,
		Site_Title:    site.Title,
		Fields:        req.Fields,
		State:         models.Pending,
	}
	if err := initializers.DB.Create(&reqModel).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create request"})
		return
	}

	payload, err := json.Marshal(reqModel)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := initializers.DB.First(&user, "id = ?", site.UserID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User not found"})
		return
	}

	_, err = node.Publish("user:"+base64.StdEncoding.EncodeToString(user.PublicKey), payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func CompleteReq(db *gorm.DB, id uint) error {
	res := db.Model(&models.Request{}).Where("id = ? AND state = ?", id, models.Pending).Update("state", models.Fulfilled)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

func DeclineReq(db *gorm.DB, id uint) error {
	res := db.Model(&models.Request{}).Where("id = ? AND state = ?", id, models.Pending).Update("state", models.Declined)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

func ProvideData(c *gin.Context, node *centrifuge.Node) {
	userRaw, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	authUser, ok := userRaw.(models.User)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid user"})
		return
	}

	var req struct {
		RequestID uint            `json:"requestId" binding:"required"`
		Payload   json.RawMessage `json:"payload" binding:"required"`
		Signature string          `json:"signature" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var requestModel models.Request
	if err := initializers.DB.First(&requestModel, "id = ?", req.RequestID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request not found"})
		return
	}

	if requestModel.State != models.Pending {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request is not pending"})
		return
	}

	var site models.Site
	if err := initializers.DB.First(&site, "public_site_key = ?", requestModel.SitePublicKey).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Site not found"})
		return
	}

	var payloadMap map[string]any
	if err := json.Unmarshal(req.Payload, &payloadMap); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid payload format"})
		return
	}

	allowedFields := make(map[string]bool)
	for _, field := range requestModel.Fields {
		allowedFields[field] = true
	}
	for key := range payloadMap {
		if !allowedFields[key] {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid payload too much info"})
			return
		}
	}

	signature, err := base64.StdEncoding.DecodeString(req.Signature)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Signature is invalid"})
		return
	}

	messageToSign := MessageToVerify{
		RequestID:     req.RequestID,
		SitePublicKey: requestModel.SitePublicKey,
		Payload:       req.Payload,
	}
	messageBytes, err := json.Marshal(messageToSign)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to create message"})
		return
	}

	if !ed25519.Verify(authUser.PublicKey, messageBytes, signature) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid signature"})
		return
	}

	message := map[string]any{
		"type":          "data_response",
		"requestId":     req.RequestID,
		"sitePublicKey": requestModel.SitePublicKey,
		"payload":       req.Payload,
		"signature":     req.Signature,
	}
	payload, err := json.Marshal(message)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if err := CompleteReq(initializers.DB, req.RequestID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update request status: " + err.Error()})
		return
	}

	_, err = node.Publish("site:"+base64.StdEncoding.EncodeToString(requestModel.SitePublicKey), payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func DeclineRequest(c *gin.Context, node *centrifuge.Node) {
	userRaw, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	_, ok := userRaw.(models.User)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid user"})
		return
	}

	var req struct {
		RequestID uint `json:"requestId" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var requestModel models.Request
	if err := initializers.DB.First(&requestModel, "id = ?", req.RequestID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request not found"})
		return
	}

	if requestModel.State != models.Pending {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request is not pending"})
		return
	}

	var site models.Site
	if err := initializers.DB.First(&site, "public_site_key = ?", requestModel.SitePublicKey).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Site not found"})
		return
	}

	if err := DeclineReq(initializers.DB, req.RequestID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update request status: " + err.Error()})
		return
	}

	message := map[string]any{
		"type":      "decline_response",
		"requestId": req.RequestID,
	}
	payload, err := json.Marshal(message)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	_, err = node.Publish("site:"+base64.StdEncoding.EncodeToString(requestModel.SitePublicKey), payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}