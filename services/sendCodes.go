package services

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
)

type BrevoEmail struct {
	Sender struct {
		Name  string `json:"name"`
		Email string `json:"email"`
	} `json:"sender"`
	To []struct {
		Email string `json:"email"`
	}
	Subject     string `json:"subject"`
	TextContent string `json:"textContent"`
}

func SendCode(email string, code string) error {
	var mail BrevoEmail

	mail.Sender.Name = os.Getenv("BREVO_SENDER_NAME")
	mail.Sender.Email = os.Getenv("BREVO_SENDER_EMAIL")

	mail.To = []struct {
		Email string `json:"email"`
	}{
		{Email: email},
	}
	mail.Subject = "Код восстановления пароля"
	mail.TextContent = fmt.Sprintf(
		"Ваш код восстановления пароля: %s\n\nКод действует 10 минут.",
		code,
	)
	body, err := json.Marshal(mail)
	if err != nil {
		return err
	}

	req, err := http.NewRequest(
		"POST",
		"https://api.brevo.com/v3/smtp/email",
		bytes.NewBuffer(body),
	)
	if err != nil {
		return err
	}
	req.Header.Set("api-key", os.Getenv("BREVO_API_KEY"))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("brevo returned status %d", resp.StatusCode)
	}
	return nil
}
