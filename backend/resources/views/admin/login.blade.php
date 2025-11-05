<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login - SwiftReach</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            height: 100vh;
            width: 100vw;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #3b82f6 100%);
            position: fixed;
            top: 0;
            left: 0;
            overflow: hidden;
        }

        .main-card {
            position: relative;
            background-color: white;
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            overflow: hidden;
            width: 960px;
            height: 600px;
            display: flex;
        }

        .left-side {
            width: 55%;
            position: relative;
            overflow: hidden;
        }

        .banner-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            position: relative;
        }

        .right-side {
            width: 45%;
            padding: 48px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            background-color: white;
        }

        .form-container {
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-top: -20px;
        }

        .logo {
            width: 200px;
            height: 200px;
            margin: 0 auto 5px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            bottom: 10px;
        }

        .logo-section {
            text-align: center;
        }

        .form-group {
            width: 85%;
            margin-bottom: 20px;
        }

        label {
            display: block;
            font-size: 14px;
            font-weight: 500;
            color: #374151;
            margin-bottom: 8px;
        }

        .input-container {
            position: relative;
        }

        .input {
            width: 100%;
            padding-left: 40px;
            padding-right: 16px;
            padding-top: 12px;
            padding-bottom: 12px;
            border: 1px solid #d1d5db;
            border-radius: 8px;
            font-size: 16px;
            background-color: #f9fafb;
            transition: all 0.2s;
            outline: none;
        }

        .input:focus {
            border-color: #2563eb;
            background-color: white;
        }

        .input-icon {
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            width: 20px;
            height: 20px;
            object-fit: contain;
        }

        .password-input {
            padding-right: 48px;
        }

        .eye-button {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            cursor: pointer;
            color: #6b7280;
            transition: color 0.2s;
        }

        .eye-button:hover {
            color: #2563eb;
        }

        .error-message {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            color: #dc2626;
            padding: 10px 14px;
            border-radius: 8px;
            font-size: 14px;
            margin-bottom: 5px;
            margin-top: 0px;
            position: relative;
            bottom: 20px;
            width: 85%;
        }

        .login-button {
            width: 85%;
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            font-weight: 600;
            border: none;
            cursor: pointer;
            transition: all 0.2s;
            font-size: 16px;
            box-sizing: border-box;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 4px rgba(37, 99, 235, 0.15);
            letter-spacing: 0.5px;
        }

        .login-button:hover {
            background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
            transform: scale(1.02);
            box-shadow: 0 3px 5px rgba(37, 99, 235, 0.2);
        }

        .login-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .footer {
            margin-top: 15px;
            text-align: center;
            width: 100%;
            position: relative;
            bottom: 5px;
        }

        .footer-auth {
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 8px;
        }

        .footer-copyright {
            font-size: 12px;
            color: #9ca3af;
        }

        .loading-container {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        .spinner {
            width: 16px;
            height: 16px;
            border: 2px solid white;
            border-top: 2px solid transparent;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    </style>
</head>
<body>
    <div class="main-card">
        <div class="left-side">
            <img src="{{ asset('images/ae1.gif') }}" alt="Banner" class="banner-image">
        </div>

        <div class="right-side">
            <div class="form-container">
                <div class="logo-section">
                    <img src="{{ asset('images/alogo.png') }}" alt="SwiftReach Logo" class="logo">
                </div>

                @if(session('error'))
                    <div class="error-message">
                        {{ session('error') }}
                    </div>
                @endif

                @if ($errors->any())
                    <div class="error-message">
                        {{ $errors->first() }}
                    </div>
                @endif

                <form id="loginForm" action="{{ route('admin.login.submit') }}" method="POST">
                    @csrf
                    
                    <div class="form-group">
                        <label for="email">Email Address</label>
                        <div class="input-container">
                            <img src="{{ asset('images/mail.webp') }}" alt="email" class="input-icon">
                            <input 
                                type="email" 
                                id="email" 
                                name="email" 
                                value="{{ old('email') }}"
                                class="input" 
                                placeholder="admin@ssct.edu.ph" 
                                required
                            >
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="password">Password</label>
                        <div class="input-container">
                            <img src="{{ asset('images/lock.png') }}" alt="password" class="input-icon">
                            <input 
                                type="password" 
                                id="password" 
                                name="password" 
                                class="input password-input" 
                                placeholder="Enter your password" 
                                required
                            >
                            <button type="button" class="eye-button" onclick="togglePassword()">
                                <span id="eyeIcon">👁️</span>
                            </button>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        class="login-button"
                        id="loginButton"
                    >
                        <span id="buttonText">Login</span>
                    </button>
                </form>

                <div class="footer">
                    <div class="footer-auth">
                        Authorized personnel only
                    </div>
                    <div class="footer-copyright">
                        © 2025 SwiftReach : University Emergency Response System
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        function togglePassword() {
            const passwordInput = document.getElementById('password');
            const eyeIcon = document.getElementById('eyeIcon');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                eyeIcon.textContent = '🙈';
            } else {
                passwordInput.type = 'password';
                eyeIcon.textContent = '👁️';
            }
        }

        document.getElementById('loginForm').addEventListener('submit', function(e) {
            const button = document.getElementById('loginButton');
            const buttonText = document.getElementById('buttonText');
            
            button.disabled = true;
            buttonText.innerHTML = '<div class="loading-container"><div class="spinner"></div><span>Logging In...</span></div>';
        });
    </script>
</body>
</html>

