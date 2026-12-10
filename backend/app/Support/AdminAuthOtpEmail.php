<?php

namespace App\Support;

use Illuminate\Support\Facades\Mail;

class AdminAuthOtpEmail
{
    /**
     * @return array<string, mixed>
     */
    public static function viewData(string $otp, int $ttlMinutes): array
    {
        return [
            'otp' => $otp,
            'ttlMinutes' => $ttlMinutes,
            'appName' => config('app.name', 'Paciano'),
        ];
    }

    public static function fromAddress(): string
    {
        return (string) config(
            'mail.admin_otp_from.address',
            config('mail.from.address', 'pacianooffice@gmail.com'),
        );
    }

    public static function fromName(): string
    {
        return (string) config(
            'mail.admin_otp_from.name',
            config('mail.from.name', config('app.name', 'Paciano')),
        );
    }

    public static function changePasswordSubject(): string
    {
        return config('app.name', 'Paciano').' — Your password change code';
    }

    public static function forgotPasswordSubject(): string
    {
        return config('app.name', 'Paciano').' — Your password reset code';
    }

    /**
     * Send OTP mail after the HTTP response without the queue (Hostinger has no worker).
     */
    public static function dispatchAfterResponse(
        string $view,
        array $mailData,
        string $toEmail,
        string $subject,
        string $logContext,
    ): void {
        $fromAddress = self::fromAddress();
        $fromName = self::fromName();

        app()->terminating(function () use (
            $view,
            $mailData,
            $toEmail,
            $fromAddress,
            $fromName,
            $subject,
            $logContext,
        ): void {
            try {
                Mail::send($view, $mailData, function ($message) use ($toEmail, $fromAddress, $fromName, $subject): void {
                    $message
                        ->to($toEmail)
                        ->from($fromAddress, $fromName)
                        ->subject($subject);
                });
            } catch (\Throwable $e) {
                report($e);
                logger()->error($logContext, [
                    'to' => $toEmail,
                    'from' => $fromAddress,
                    'error' => $e->getMessage(),
                ]);
            }
        });
    }
}