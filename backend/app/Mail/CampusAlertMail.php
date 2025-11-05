<?php

namespace App\Mail;

use App\Models\CampusAlert;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class CampusAlertMail extends Mailable
{
    use Queueable, SerializesModels;

    public $alert;

    /**
     * Create a new message instance.
     */
    public function __construct(CampusAlert $alert)
    {
        $this->alert = $alert;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject('Campus Alert: ' . $this->alert->title)
                    ->view('emails.campus-alert')
                    ->with(['alert' => $this->alert]);
    }

}

