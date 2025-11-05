<?php

namespace App\Providers;

use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Listeners\SendEmailVerificationNotification;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Event;
use App\Events\EmergencyReportSubmitted;
use App\Events\CampusAlertCreated;
use App\Listeners\SendEmergencyNotification;
use App\Listeners\SendCampusAlertNotification;

class EventServiceProvider extends ServiceProvider
{
    protected $listen = [
        Registered::class => [
            SendEmailVerificationNotification::class,
        ],
        EmergencyReportSubmitted::class => [
            SendEmergencyNotification::class,
        ],
        CampusAlertCreated::class => [
            SendCampusAlertNotification::class,
        ],
    ];

    public function boot()
    {
        //
    }

    public function shouldDiscoverEvents()
    {
        return false;
    }
} 