# Admin password OTP email

Forgot password and change password both email a **6-digit OTP** to the admin’s registered address.

## Sender

Default **From:** `pacianooffice@gmail.com` (`MAIL_FROM_ADDRESS` / `ADMIN_OTP_FROM_ADDRESS` in `.env`).

## Templates

- `resources/views/emails/change-password-otp.blade.php`
- `resources/views/emails/forgot-password-otp.blade.php`
- Shared layout: `resources/views/emails/partials/admin-otp-layout.blade.php`

## Gmail (Hostinger / live)

In `backend/.env`:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_ENCRYPTION=tls
MAIL_USERNAME=pacianooffice@gmail.com
MAIL_PASSWORD=your-google-app-password
MAIL_FROM_ADDRESS=pacianooffice@gmail.com
MAIL_FROM_NAME=Paciano
```

Use a [Google App Password](https://myaccount.google.com/apppasswords) (2FA required), not the normal Gmail password.

After changing `.env`: `php artisan config:clear` and `php artisan config:cache` on the server.

**Live checklist**

- `MAIL_MAILER=smtp` (not `log` — `log` only writes to `storage/logs/laravel.log`)
- Valid `MAIL_PASSWORD` (Google **App Password**, not the normal Gmail password)
- OTP mail runs **synchronously** after the API response; a queue worker is **not** required

If OTP still fails, check `storage/logs/laravel.log` for `Forgot password OTP mail failed` or `Change password OTP mail failed`.

## API

| Action | Endpoint |
|--------|----------|
| Forgot — send OTP | `POST /api/auth/forgot-password/otp/send` |
| Forgot — verify | `POST /api/auth/forgot-password/otp/verify` |
| Change — send OTP | `POST /api/auth/change-password/otp/send` (auth) |
| Change — verify | `POST /api/auth/change-password/otp/verify` (auth) |

## Local testing

- `MAIL_MAILER=log` → OTP content in `storage/logs/laravel.log`
- Or set `CHANGE_PASSWORD_TEST_OTP=123456` / `FORGOT_PASSWORD_TEST_OTP=123456` to skip sending mail