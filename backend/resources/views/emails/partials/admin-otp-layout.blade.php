@php
    $headline = $headline ?? 'Verification code';
    $intro = $intro ?? '';
    $footerNote = $footerNote ?? 'If you did not request this code, you can ignore this email.';
    $year = date('Y');
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>{{ $headline }} — {{ $appName }}</title>
</head>
<body style="margin:0;padding:0;background-color:#e8e2d4;font-family:Georgia,'Times New Roman',serif;-webkit-font-smoothing:antialiased;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#e8e2d4;padding:32px 16px;">
    <tr>
        <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background-color:#fffdf8;border:1px solid #d7cdb8;border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(16,38,25,0.12);">
                <tr>
                    <td style="background:linear-gradient(165deg,#0e2d20 0%,#102619 45%,#09160f 100%);padding:28px 32px 24px;text-align:center;">
                        <p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.32em;text-transform:uppercase;color:#c8bc82;">
                            {{ $appName }}
                        </p>
                        <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;line-height:1.25;color:#fffdf5;">
                            {{ $headline }}
                        </h1>
                    </td>
                </tr>
                <tr>
                    <td style="padding:32px 32px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#3d4a3a;">
                        <p style="margin:0 0 20px;">{{ $intro }}</p>
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                                <td align="center" style="padding:20px 16px;background-color:#f4efe4;border:1px solid #d7cdb8;border-radius:12px;">
                                    <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#657067;">
                                        Your one-time code
                                    </p>
                                    <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:700;letter-spacing:0.35em;color:#0e2d20;">
                                        {{ $otp }}
                                    </p>
                                </td>
                            </tr>
                        </table>
                        <p style="margin:20px 0 0;font-size:13px;color:#657067;">
                            This code expires in <strong style="color:#3d4a22;">{{ $ttlMinutes }} minutes</strong>. Enter it once on the admin screen to continue.
                        </p>
                        <p style="margin:16px 0 0;font-size:12px;line-height:1.55;color:#8a8177;">
                            {{ $footerNote }}
                        </p>
                    </td>
                </tr>
                <tr>
                    <td style="padding:16px 32px 24px;border-top:1px solid #ede4d8;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#a39a8f;">
                        © {{ $year }} {{ $appName }} · Admin security
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
</body>
</html>