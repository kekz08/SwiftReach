<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SwiftReach - University Emergency Response System</title>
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
            background: linear-gradient(135deg, #F6D6D6 0%, #FC6969 16%, #EF1317 50%);
            font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            overflow: hidden;
            position: fixed;
            top: 0;
            left: 0;
        }

        .ellipse {
            position: absolute;
            background-color: #FFFFFF;
            border-radius: 80%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 110vw;
            height: 87vh;
            border: 1px solid #E2E2E2;
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
        }

        .logo-container {
            margin-bottom: 2.5rem;
            opacity: 0;
            animation: fadeInUp 1s ease-out 0.3s forwards;
        }

        .logo {
            height: 420px;
            width: auto;
            object-fit: contain;
            position: relative;
            bottom: 40px;
            margin-top: 20px;
            filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
        }

        .tagline {
            font-size: 1.7rem;
            font-weight: 700;
            color: #2d3748;
            text-align: center;
            position: relative;
            bottom: 145px;
            line-height: 1.2;
            letter-spacing: -0.02em;
            opacity: 0;
            animation: fadeInUp 1s ease-out 0.6s forwards;
            background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .button {
            padding: 1.2rem 3.5rem;
            font-size: 1.55rem;
            font-weight: bold;
            color: #FFFFFF;
            background: linear-gradient(to right, #00F908 0%, #018C1F 100%);
            border: 1px solid #ffffff;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 4px 6px rgba(1, 140, 31, 0.2);
            text-transform: uppercase;
            position: relative;
            bottom: 70px;
            height: 95px;
            width: auto;
        }

        .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(1, 140, 31, 0.3);
        }

        .button:active {
            transform: translateY(0) scale(0.98);
        }

        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    </style>
</head>
<body>
    <div class="ellipse">
        <div class="logo-container">
            <img src="{{ asset('images/alogo.png') }}" alt="SwiftReach Logo" class="logo">
        </div>

        <h1 class="tagline">
            Respond with Speed, Care with Compassion.
        </h1>

        <a href="{{ route('admin.login') }}" class="button">
            GET STARTED
        </a>
    </div>
</body>
</html>

