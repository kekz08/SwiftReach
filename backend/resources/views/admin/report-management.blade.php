@extends('admin.layouts.dashboard')

@section('title', 'Report Management')
@section('page-title', 'Report Management')

@section('content')
<div style="padding: 20px;">
    <p>Report Management view - Fetching data from API...</p>
    <div id="reportManagementContent">Loading reports...</div>
</div>

<script>
// Will be populated via AJAX API calls similar to React version
fetch('/api/admin/reports')
    .then(response => response.json())
    .then(data => {
        console.log('Reports loaded:', data);
        document.getElementById('reportManagementContent').innerHTML = 
            '<p>Reports loaded from API. Full implementation needed with table rendering.</p>';
    })
    .catch(error => console.error('Error:', error));
</script>
@endsection

