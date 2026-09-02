func GetUserProfile(c *gin.Context) {
	var body struct {
		UserID uint
	}
	if c.Bind(&body) != nil {
		c.JOSN(http.StatusBadRequest, gin.H{
			"error": "Failed to read data",
		})
		return
	}
	var User models.UserProfile
	err := initializers.DB.Model(models.UserProfile{}).Where("userId = ?", body.UserID).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"User Profile": User,
	})
}