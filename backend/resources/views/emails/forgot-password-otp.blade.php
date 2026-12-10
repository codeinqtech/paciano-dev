@include('emails.partials.admin-otp-layout', [
    'headline' => 'Reset your password',
    'intro' => 'We received a request to reset the password for your '.$appName.' admin account. Use the verification code below to set your new password.',
    'footerNote' => 'If you did not request a password reset, you can ignore this email. Your password will stay the same.',
    'otp' => $otp,
    'ttlMinutes' => $ttlMinutes,
    'appName' => $appName,
])