<?php

namespace App\Mail;

use App\Models\Cv;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CvUpdateReminderEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $cv;
    public $url;

    /**
     * Create a new message instance.
     */
    public function __construct(Cv $cv)
    {
        $this->cv = $cv;
        $this->url=route('login');
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Emlékeztető: Önéletrajz frissítése (ID: #{$this->cv->id})",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        //Email frontendje (blade.php)
        return new Content(
            view: 'emails.cv_update_reminder',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
