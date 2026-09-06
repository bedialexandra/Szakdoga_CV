<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

//Mindennap reggel 8 órakkor lefuttatja a parancsot
Schedule::command('cv:send-update-reminders')->dailyAt('08:00');
