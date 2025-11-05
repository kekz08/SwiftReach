<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        //
    ];

    public function boot(): void
    {
        $this->registerPolicies();

        Gate::define('manage-users', function ($user) {
            return $user->is_admin;
        });

        Gate::define('manage-reports', function ($user) {
            return $user->is_admin;
        });

        Gate::define('manage-alerts', function ($user) {
            return $user->is_admin;
        });

        Gate::define('view-reports', function ($user) {
            return $user->is_admin || $user->id === $user->id;
        });
    }
} 