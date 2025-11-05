<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Admin Dashboard') - SwiftReach</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background-color: #f5f5f5;
        }

        .dashboard-container {
            display: flex;
            min-height: 100vh;
        }

        .sidebar {
            width: 250px;
            height: 100vh;
            background: linear-gradient(180deg, #FF9B9B 0%, #F25454 100%);
            color: white;
            padding: 0;
            box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
            position: fixed;
            left: 0;
            top: 0;
            z-index: 999;
            display: flex;
            flex-direction: column;
        }

        .sidebar-header {
            padding: 30px 20px 0 20px;
            text-align: center;
        }

        .sidebar-title {
            position: relative;
            bottom: 34px;
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 15px;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        .sidebar-divider {
            height: 2px;
            background-color: rgba(255, 255, 255, 0.3);
            margin: 0 20px 30px 20px;
            position: relative;
            bottom: 30px;
        }

        .sidebar-logo {
            margin: 0 20px 30px 20px;
            width: 170px;
            height: 170px;
            position: relative;
            bottom: 50px;
            object-fit: contain;
            transition: transform 0.3s ease;
        }

        .sidebar-logo:hover {
            transform: scale(1.05);
        }

        .sidebar-menu {
            list-style: none;
            padding: 0;
            margin: 0;
            flex: 1;
        }

        .sidebar-menu-item {
            position: relative;
            bottom: 70px;
            padding: 0;
            margin: 0;
        }

        .sidebar-menu-link {
            display: flex;
            align-items: center;
            padding: 20px 25px;
            color: white;
            text-decoration: none;
            transition: all 0.3s ease;
            border-right: 4px solid transparent;
            cursor: pointer;
        }

        .sidebar-menu-link:hover {
            background-color: rgba(255, 255, 255, 0.1);
            transform: translateY(-3px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .sidebar-menu-link.active {
            background-color: rgba(255, 255, 255, 0.2);
            border-right: 4px solid white;
        }

        .sidebar-menu-icon {
            width: 32px;
            height: 32px;
            margin-right: 12px;
            object-fit: contain;
        }

        .sidebar-menu-text {
            font-size: 16px;
            font-weight: 500;
        }

        .sidebar-footer {
            padding: 20px;
            border-top: 1px solid rgba(255, 255, 255, 0.3);
        }

        .sidebar-logout-btn {
            width: 100%;
            padding: 12px;
            background-color: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.3);
            border-radius: 6px;
            color: white;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            font-size: 16px;
            font-weight: bold;
        }

        .sidebar-logout-btn:hover {
            background-color: rgba(255, 255, 255, 0.2);
            transform: scale(1.02);
        }

        .main-content {
            flex: 1;
            margin-left: 250px;
            display: flex;
            flex-direction: column;
            padding-top: 80px;
        }

        .header {
            background-color: #ffffff;
            padding: 20px 30px;
            position: fixed;
            top: 0;
            left: 250px;
            right: 0;
            z-index: 100;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .header-title {
            color: #333;
            margin: 0;
            font-size: 28px;
            font-weight: bold;
        }

        .notification-container {
            position: relative;
        }

        .bell-icon {
            margin-right: 20px;
            font-size: 24px;
            cursor: pointer;
            color: #666;
            transition: all 0.3s ease;
        }

        .page-content {
            flex: 1;
            padding: 20px;
        }
    </style>
    @stack('styles')
</head>
<body>
    <div class="dashboard-container">
        <!-- Sidebar -->
        <div class="sidebar">
            <div class="sidebar-header">
                <h2 class="sidebar-title">Admin Panel</h2>
                <div class="sidebar-divider"></div>
                <img src="{{ asset('images/alogo.png') }}" alt="Logo" class="sidebar-logo">
            </div>
            
            <ul class="sidebar-menu">
                <li class="sidebar-menu-item">
                    <a href="{{ route('admin.dashboard') }}" class="sidebar-menu-link {{ request()->routeIs('admin.dashboard') ? 'active' : '' }}">
                        <img src="{{ asset('images/dashi.png') }}" alt="Dashboard" class="sidebar-menu-icon">
                        <span class="sidebar-menu-text">Dashboard</span>
                    </a>
                </li>
                <li class="sidebar-menu-item">
                    <a href="{{ route('admin.report-management') }}" class="sidebar-menu-link {{ request()->routeIs('admin.report-management') ? 'active' : '' }}">
                        <img src="{{ asset('images/files.png') }}" alt="Report Management" class="sidebar-menu-icon">
                        <span class="sidebar-menu-text">Report Management</span>
                    </a>
                </li>
                <li class="sidebar-menu-item">
                    <a href="{{ route('admin.campus-alert') }}" class="sidebar-menu-link {{ request()->routeIs('admin.campus-alert') ? 'active' : '' }}">
                        <img src="{{ asset('images/sis.png') }}" alt="Campus Alert" class="sidebar-menu-icon">
                        <span class="sidebar-menu-text">Campus Alert</span>
                    </a>
                </li>
                <li class="sidebar-menu-item">
                    <a href="{{ route('admin.report-history') }}" class="sidebar-menu-link {{ request()->routeIs('admin.report-history') ? 'active' : '' }}">
                        <img src="{{ asset('images/folder1.png') }}" alt="Report History" class="sidebar-menu-icon">
                        <span class="sidebar-menu-text">Report History</span>
                    </a>
                </li>
                <li class="sidebar-menu-item">
                    <a href="{{ route('admin.user-information') }}" class="sidebar-menu-link {{ request()->routeIs('admin.user-information') ? 'active' : '' }}">
                        <img src="{{ asset('images/user1.png') }}" alt="User Information" class="sidebar-menu-icon">
                        <span class="sidebar-menu-text">User Information</span>
                    </a>
                </li>
            </ul>

            <div class="sidebar-footer">
                <form action="{{ route('admin.logout') }}" method="POST" style="margin: 0;">
                    @csrf
                    <button type="submit" class="sidebar-logout-btn">
                        <span style="margin-right: 8px;">🔓</span>
                        Logout
                    </button>
                </form>
            </div>
        </div>

        <!-- Main Content -->
        <div class="main-content">
            <header class="header">
                <h1 class="header-title">@yield('page-title', 'Dashboard')</h1>
                <div class="notification-container">
                    <span class="bell-icon">🔔</span>
                </div>
            </header>

            <div class="page-content">
                @yield('content')
            </div>
        </div>
    </div>

    <script>
        // Simple CSRF token setup for AJAX requests
        document.addEventListener('DOMContentLoaded', function() {
            const token = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
            window.csrfToken = token;
        });
    </script>

    @stack('scripts')
</body>
</html>

