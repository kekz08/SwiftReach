@extends('admin.layouts.dashboard')

@section('title', 'User Information')
@section('page-title', 'User Information')

@section('content')
<div style="padding: 20px;">
    <p>User Information view - Fetching data from API...</p>
    <div id="userInformationContent">Loading users...</div>
</div>

<script>
fetch('/api/admin/user-information')
    .then(response => response.json())
    .then(data => {
        console.log('Users loaded:', data);
        document.getElementById('userInformationContent').innerHTML = 
            '<p>Users loaded from API. Full implementation needed.</p>';
    })
    .catch(error => console.error('Error:', error));
</script>
@endsection

