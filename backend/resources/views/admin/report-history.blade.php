@extends('admin.layouts.dashboard')

@section('title', 'Report History')
@section('page-title', 'Report History')

@section('content')
<div style="padding: 20px;">
    <p>Report History view - Fetching data from API...</p>
    <div id="reportHistoryContent">Loading history...</div>
</div>

<script>
fetch('/api/admin/reports/history')
    .then(response => response.json())
    .then(data => {
        console.log('History loaded:', data);
        document.getElementById('reportHistoryContent').innerHTML = 
            '<p>History loaded from API. Full implementation needed.</p>';
    })
    .catch(error => console.error('Error:', error));
</script>
@endsection

