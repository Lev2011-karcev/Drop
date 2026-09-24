package main

import (
	"drop/controllers"
	"drop/initializers"
	"drop/middleware"
	"drop/models"
	"encoding/json"
	"net/http"
	"time"

	"github.com/centrifugal/centrifuge"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func init() {
	initializers.LoadEnvVariables()
	initializers.ConnectToDb()
	initializers.SyncDatabse()
}

func ClearOldFulfilledReq(db *gorm.DB) {
	oneMonthAgo := time.Now().AddDate(0, 0, -30)
	res := db.Where("state = ? AND updated_at <= ?", models.Fulfilled, oneMonthAgo).Delete(&models.Request{})
	if res.Error != nil {
		return
	}

}

func main() {
	go func() {
		ClearOldFulfilledReq(initializers.DB)
		ticker := time.NewTicker(24 * time.Hour)
		defer ticker.Stop()
		for range ticker.C {
			ClearOldFulfilledReq(initializers.DB)
		}
	}()
	router := gin.Default()

	node, err := centrifuge.New(centrifuge.Config{})
	if err != nil {
		panic(err)
	}

	node.OnConnect(func(client *centrifuge.Client) {
		var data map[string]string

		if err := json.Unmarshal(client.Info(), &data); err != nil {
			return
		}

		role := data["role"]
		pubKey := data["pubKey"]

		client.OnSubscribe(func(
			e centrifuge.SubscribeEvent,
			cb centrifuge.SubscribeCallback,
		) {
			var expectedChannel string

			switch role {
			case "site":
				expectedChannel = "site:" + pubKey

			case "user":
				expectedChannel = "user:" + pubKey

			default:
				cb(
					centrifuge.SubscribeReply{},
					centrifuge.ErrorPermissionDenied,
				)
				return
			}

			if e.Channel != expectedChannel {
				cb(
					centrifuge.SubscribeReply{},
					centrifuge.ErrorPermissionDenied,
				)
				return
			}

			cb(centrifuge.SubscribeReply{}, nil)
		})
	})

	if err := node.Run(); err != nil {
		panic(err)
	}

	wsHandler := centrifuge.NewWebsocketHandler(
		node,
		centrifuge.WebsocketConfig{
			CheckOrigin: func(r *http.Request) bool {
				return true
			},
			/*
				Надо будет при покупке домена добавить провренку ориджина
				CheckOrigin: func(r *http.Request) bool {
					return r.Header.Get("Origin") == "https://drop.example"
				}
					так примерно
			*/
		},
	)

	router.GET(
		"/ws",
		middleware.WsAuthMiddleware,
		gin.WrapH(wsHandler),
	)
	router.GET("/site-demo", func(c *gin.Context) {
       c.HTML(http.StatusOK, "site-demo.html", gin.H{})
    })
	router.LoadHTMLGlob("templates/*")

	router.Static("/static", "./static")
	router.GET("/", func(c *gin.Context) {
		c.HTML(http.StatusOK, "index.html", gin.H{})
	})
	router.POST("/forgot-password", controllers.ForgotPassword)
	router.POST("/reset-password", controllers.CheckEmailCodeAndChangePassword)
	router.POST("/signup", controllers.SignUp)
	router.POST("/login", controllers.Login)
	router.GET(
		"/validate",
		middleware.RequireAuth,
		controllers.Validate,
	)

	authorized := router.Group("/api")
	authorized.Use(middleware.RequireAuth)
	authorized.POST("/ws-token", controllers.GetWsToken)
	authorized.POST(
		"/newSiteConnection",
		controllers.NewSite,
	)
	authorized.GET("/getPublicKey", controllers.GetPublicKey)
	authorized.POST("logout", controllers.LogOut)

	router.POST(
		"/request-data",
		middleware.RequireAuth,
		func(c *gin.Context) {
			controllers.RequestData(c, node)
		},
	)

	router.POST(
		"/provide-data",
		middleware.RequireAuth,
		func(c *gin.Context) {
			controllers.ProvideData(c, node)
		},
	)
	authorized.GET("/profile", controllers.GetUserProfile)
	authorized.POST("/profile/create", controllers.CreateUserProfile)
	authorized.POST("/profile/update", controllers.UpdateUserProfile)
	authorized.GET("/sites", controllers.GetSites)

	if err := router.Run(); err != nil {
		panic(err)
	}
}