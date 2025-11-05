@extends('admin.layouts.dashboard')

@section('title', 'Dashboard')
@section('page-title', 'Dashboard')

@push('styles')
<style>
    .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 20px;
        margin-bottom: 30px;
    }

    .stat-card {
        background-color: white;
        border-radius: 12px;
        padding: 25px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 15px;
    }

    .stat-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2);
    }

    .stat-header {
        display: flex;
        align-items: center;
        gap: 15px;
    }

    .stat-icon-container {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }

    .stat-icon {
        width: 28px;
        height: 28px;
        object-fit: contain;
    }

    .stat-label {
        font-size: 16px;
        color: #666;
        font-weight: bold;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .stat-number {
        margin-left: 15px;
        font-size: 36px;
        font-weight: bold;
        color: #F25454;
        margin-top: 10px;
    }

    .content-grid {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 30px;
        margin-top: 20px;
    }

    .section {
        background-color: white;
        border-radius: 12px;
        padding: 25px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .section-title {
        font-size: 20px;
        font-weight: bold;
        margin-bottom: 20px;
        color: #333;
        border-bottom: 2px solid #F25454;
        padding-bottom: 10px;
    }

    .table {
        width: 100%;
        border-collapse: collapse;
    }

    .table-header {
        background-color: #f8f9fa;
        border-bottom: 2px solid #e9ecef;
    }

    th {
        padding: 12px 8px;
        text-align: left;
        font-weight: 600;
        font-size: 14px;
        color: #495057;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    td {
        padding: 12px 8px;
        border-bottom: 1px solid #e9ecef;
        font-size: 14px;
        color: #333;
    }

    tr {
        transition: background-color 0.2s ease;
    }

    tr:hover {
        background-color: #f8f9fa;
    }

    .image-cell {
        width: 50px;
        height: 50px;
        border-radius: 8px;
        object-fit: cover;
        cursor: pointer;
    }

    .no-image {
        width: 50px;
        height: 50px;
        background-color: #f0f0f0;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: #666;
    }

    .activity-timeline {
        max-height: 400px;
        overflow-y: auto;
    }

    .activity-item {
        display: flex;
        align-items: flex-start;
        margin-bottom: 15px;
        padding: 10px;
        border-radius: 8px;
        transition: background-color 0.2s ease;
    }

    .activity-item:hover {
        background-color: #f8f9fa;
    }

    .activity-icon {
        font-size: 20px;
        margin-right: 12px;
        margin-top: 2px;
        min-width: 30px;
    }

    .activity-content {
        flex: 1;
    }

    .activity-text {
        font-size: 14px;
        color: #333;
        margin-bottom: 4px;
        line-height: 1.4;
    }

    .activity-time {
        font-size: 12px;
        color: #666;
        font-style: italic;
    }

    .status-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
        text-align: center;
        min-width: 80px;
        display: inline-block;
    }

    .no-data-container {
        text-align: center;
        padding: 40px;
        color: #666;
        font-size: 16px;
    }

    .loading-container {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 200px;
        font-size: 18px;
        color: #666;
    }
</style>
@endpush

@section('content')
    <div id="dashboardData">
        <div class="loading-container">
            Loading dashboard data...
        </div>
    </div>
@endsection

@push('scripts')
<script>
    fetch('/api/admin/dashboard/stats')
        .then(response => response.json())
        .then(stats => {
            const dashboardHtml = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-header">
                            <div class="stat-icon-container" style="background-color: rgba(255, 82, 82, 0.1);">
                                <img src="{{ asset('images/emergency1.png') }}" alt="Active Emergencies" class="stat-icon">
                            </div>
                            <div class="stat-label">Active Emergencies</div>
                        </div>
                        <div class="stat-number">${stats.data?.activeEmergencies || 0}</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-header">
                            <div class="stat-icon-container" style="background-color: rgba(33, 150, 243, 0.1);">
                                <img src="{{ asset('images/file.png') }}" alt="Total Reports" class="stat-icon">
                            </div>
                            <div class="stat-label">Total Reports</div>
                        </div>
                        <div class="stat-number">${stats.data?.totalReports || 0}</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-header">
                            <div class="stat-icon-container" style="background-color: rgba(255, 193, 7, 0.1);">
                                <img src="{{ asset('images/bell1.png') }}" alt="Alerts Sent" class="stat-icon">
                            </div>
                            <div class="stat-label">Alerts Sent</div>
                        </div>
                        <div class="stat-number">${stats.data?.alertsSent || 0}</div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-header">
                            <div class="stat-icon-container" style="background-color: rgba(76, 175, 80, 0.1);">
                                <img src="{{ asset('images/user1.png') }}" alt="Registered Users" class="stat-icon">
                            </div>
                            <div class="stat-label">Registered Users</div>
                        </div>
                        <div class="stat-number">${stats.data?.registeredUsers || 0}</div>
                    </div>
                </div>

                <div class="content-grid" id="reportsSection">
                    <div class="loading-container">Loading reports...</div>
                </div>
            `;
            document.getElementById('dashboardData').innerHTML = dashboardHtml;
            
            // Load recent reports
            loadRecentReports();
            loadActivityTimeline();
        })
        .catch(error => {
            console.error('Error loading dashboard:', error);
            document.getElementById('dashboardData').innerHTML = 
                '<div class="loading-container">Error loading dashboard data. Please refresh the page.</div>';
        });

    function loadRecentReports() {
        fetch('/api/admin/dashboard/recent-reports')
            .then(response => response.json())
            .then(data => {
                const reports = data.data || [];
                const reportsHtml = `
                    <div class="section">
                        <h2 class="section-title">Recent Reports</h2>
                        ${reports.length === 0 ? 
                            '<div class="no-data-container">No recent reports</div>' :
                            `<div style="overflow-x: auto;">
                                <table class="table">
                                    <thead class="table-header">
                                        <tr>
                                            <th>ID</th>
                                            <th>Type</th>
                                            <th>Location</th>
                                            <th>Image</th>
                                            <th>Time</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${reports.map(report => `
                                            <tr>
                                                <td>${report.id}</td>
                                                <td>${report.emergency_type}</td>
                                                <td>${report.location}</td>
                                                <td>${report.image_path ? 
                                                    `<img src="/storage/${report.image_path}" alt="Emergency" class="image-cell" onclick="window.open('/storage/${report.image_path}', '_blank')">` : 
                                                    '<div class="no-image">No Image</div>'
                                                }</td>
                                                <td>${new Date(report.created_at).toLocaleString()}</td>
                                                <td><span class="status-badge" style="${getStatusStyle(report.status)}">${report.status}</span></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>`
                        }
                    </div>
                `;
                document.getElementById('reportsSection').innerHTML = reportsHtml + 
                    document.getElementById('reportsSection').querySelector('.section').outerHTML;
            })
            .catch(error => console.error('Error loading recent reports:', error));
    }

    function loadActivityTimeline() {
        fetch('/api/admin/dashboard/activity-timeline')
            .then(response => response.json())
            .then(data => {
                const activities = data.data || [];
                const activityHtml = `
                    <div class="section">
                        <h2 class="section-title">Activity Timeline</h2>
                        ${activities.length === 0 ? 
                            '<div class="no-data-container">No recent activity</div>' :
                            `<div class="activity-timeline">
                                ${activities.map(activity => `
                                    <div class="activity-item">
                                        <div class="activity-icon">${getActivityIcon(activity.activity)}</div>
                                        <div class="activity-content">
                                            <div class="activity-text">${activity.activity}</div>
                                            <div class="activity-time">${new Date(activity.timestamp).toLocaleString()}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>`
                        }
                    </div>
                `;
                document.getElementById('reportsSection').innerHTML += activityHtml;
            })
            .catch(error => console.error('Error loading activity timeline:', error));
    }

    function getStatusColor(status) {
        const statusLower = status?.toLowerCase();
        switch (statusLower) {
            case 'pending': return '#FFA500';
            case 'in progress': return '#2196F3';
            case 'resolved': return '#4CAF50';
            case 'rejected': return '#F44336';
            default: return '#757575';
        }
    }

    function getStatusStyle(status) {
        const color = getStatusColor(status);
        return `background-color: ${color}; color: white;`;
    }

    function getActivityIcon(activity) {
        const activityType = activity.toLowerCase();
        if (activityType.includes('user registered') || activityType.includes('user logged')) return '👤';
        if (activityType.includes('emergency') || activityType.includes('report')) return '🚨';
        if (activityType.includes('campus alert')) return '📢';
        if (activityType.includes('admin')) return '👨‍💼';
        return '📋';
    }
</script>
@endpush

