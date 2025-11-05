<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateReportStatusRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'status' => 'required|in:pending,in_progress,resolved,rejected',
            'admin_notes' => 'nullable|string',
            'assigned_to' => 'nullable|exists:users,id',
            'response_time' => 'nullable|integer|min:0',
            'resolution_notes' => 'nullable|string|required_if:status,resolved'
        ];
    }
} 