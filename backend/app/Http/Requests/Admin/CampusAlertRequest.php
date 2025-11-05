<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class CampusAlertRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'severity' => 'required|in:low,medium,high',
            'location' => 'required|string',
            'expires_at' => 'required|date|after:now',
            'send_sms' => 'boolean',
            'send_email' => 'boolean',
            'send_mobile_app' => 'boolean'
        ];
    }
} 