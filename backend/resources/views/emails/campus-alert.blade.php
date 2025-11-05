<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Campus Alert: {{ $alert->title }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .alert-container {
            border-left: 4px solid #DC2626;
            background-color: #FEF2F2;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .alert-title {
            font-size: 24px;
            font-weight: bold;
            color: #DC2626;
            margin-bottom: 10px;
        }
        .alert-message {
            font-size: 16px;
            color: #666;
            margin-bottom: 15px;
            white-space: pre-wrap;
        }
        .alert-footer {
            font-size: 12px;
            color: #999;
            margin-top: 20px;
            padding-top: 15px;
            border-top: 1px solid #E5E5E5;
        }
        .delivery-methods {
            margin-top: 15px;
            font-size: 14px;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="alert-container">
        <div class="alert-title">Campus Alert: {{ $alert->title }}</div>
        
        <div class="alert-message">{{ $alert->message }}</div>
        
        <div class="delivery-methods">
            <strong>Delivery Methods:</strong> 
            @php
                $methods = $alert->delivery_methods ?? [];
                $formattedMethods = array_map(function($method) {
                    return ucfirst(str_replace('_', ' ', $method));
                }, $methods);
            @endphp
            {{ implode(', ', $formattedMethods) }}
        </div>
        
        <div class="alert-footer">
            <p>This is an automated message from SwiftReach Campus Alert System.</p>
            <p>Sent on: {{ $alert->created_at ? $alert->created_at->format('F j, Y \a\t g:i A') : 'N/A' }} (Manila Time)</p>
        </div>
    </div>
</body>
</html>

