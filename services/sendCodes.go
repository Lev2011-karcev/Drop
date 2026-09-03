package services

import (
	"context"
	"fmt"
	"os"

	"github.com/resend/resend-go/v3"
)

func SendCode(ctx context.Context, email string, code string) error {
	client := resend.NewClient(os.Getenv("RESEND_API_KEY"))

	params := &resend.SendEmailRequest{
		From:    fmt.Sprintf("%s <%s>", os.Getenv("RESEND_SENDER_NAME"), os.Getenv("RESEND_SENDER_EMAIL")),
		To:      []string{email},
		Subject: "Код восстановления пароля",
		Text:    fmt.Sprintf("Ваш код восстановления пароля: %s\n\nКод действует 10 минут.", code),
	}

	_, err := client.Emails.SendWithContext(ctx, params)
	return err
}
