@extends('admin.layouts.dashboard')

@section('title', 'Campus Alert')
@section('page-title', 'Campus Alert')

@section('content')
<div style="padding: 20px;">
    <p>Campus Alert view - Fetching data from API...</p>
    <div id="campusAlertContent">Loading alerts...</div>
</div>

<script>
fetch('/api/admin/campus-alerts')
    .then(response => response.json())
    .then(data => {
        console.log('Alerts loaded:', data);
        document.getElementById('campusAlertContent').innerHTML = 
            '<p>Alerts loaded from API. Full implementation needed.</p>';
    })
    .catch(error => console.error('Error:', error));
</script>
@endsection

