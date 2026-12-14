<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify Email</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .container {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 8px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #2563eb;
            margin: 0;
        }
        .content {
            background: white;
            padding: 30px;
            border-radius: 8px;
        }
        .button {
            display: inline-block;
            background: #2563eb;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin-top: 20px;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Online Shopping</h1>
        </div>
        <div class="content">
            <h2>Verify Your Email Address</h2>
            <p>Thank you for registering with Online Shopping!</p>
            <p>Please click the button below to verify your email address:</p>
            <p>
                <a href="{{ $verificationUrl }}" class="button">Verify Email Address</a>
            </p>
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                If you did not create an account, no further action is required.
            </p>
            <p style="font-size: 14px; color: #666;">
                This link will expire in 60 minutes.
            </p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Online Shopping. All rights reserved.</p>
        </div>
    </div>
</body>
</html>