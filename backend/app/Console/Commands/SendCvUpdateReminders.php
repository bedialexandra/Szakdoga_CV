<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\CV;
use App\Mail\CvUpdateReminderEmail;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class SendCvUpdateReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'cv:send-update-reminders';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Emlékeztető e-mail küldése azoknak a felhasználóknak, akik 1 éve nem módosították az önéletrajzukat.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        // 1 éve nem frissített CV-k keresése
        $oneYearAgo = Carbon::now()->subYear(); // 1 évvel ezelőtti dátum 00:00:00 órakkor
       // $oneYearAgoEnd = Carbon::now()->subYear()->endOfDay(); // 1 évvel ezelőtti dátum 23:59:59 órakkor

        $cvs = Cv::where('updated_at', '<=', $oneYearAgo)
                 ->with('teacher.user') // Csatoljuk a teacher modellt az e-mail címhez
                 ->get();


        $count = 0;

        foreach ($cvs as $cv) {
            // Megkeresi a címzett e-mail címét
            $recipientEmail = $cv->teacher->user->email ?? null;

            if ($recipientEmail) {
                Mail::to($recipientEmail)->send(new CvUpdateReminderEmail($cv));
                $count++;
            }
        }

        $this->info("Sikeresen elküldve {$count} db emlékeztető e-mail.");
    }
}
