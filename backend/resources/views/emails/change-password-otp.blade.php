@include('emails.partials.admin-otp-layout', [
    'headline' => 'Change your password',
    'intro' => 'We received a request to update the password for your '.$appName.' admin account. Use the verification code below to confirm this change.',
    'footerNote' => 'If you did not try to change your password, secure your account and contact your super admin.',
    'otp' => $otp,
    'ttlMinutes' => $ttlMinutes,
    'appName' => $appName,
])