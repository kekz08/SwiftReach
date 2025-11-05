<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SmsService
{
    /**
     * Send SMS to a phone number
     *
     * @param string $to Phone number in E.164 format (e.g., +1234567890)
     * @param string $message Message to send
     * @return array ['success' => bool, 'message' => string, 'provider' => string]
     */
    public function sendSms($to, $message)
    {
        // Clean phone number - remove any non-numeric characters except +
        $to = preg_replace('/[^0-9+]/', '', trim($to));
        
        if (empty($to)) {
            return [
                'success' => false,
                'message' => 'Invalid phone number: empty',
                'provider' => 'none'
            ];
        }
        
        // Format phone number to E.164 format
        $originalNumber = $to;
        $to = $this->formatPhoneNumber($to);
        
        if (!$to) {
            Log::warning('Failed to format phone number', [
                'original' => $originalNumber,
                'cleaned' => preg_replace('/[^0-9+]/', '', trim($originalNumber))
            ]);
            return [
                'success' => false,
                'message' => 'Invalid phone number format',
                'provider' => 'none'
            ];
        }
        
        // Log phone number formatting for debugging
        if ($originalNumber !== $to) {
            Log::info('Phone number formatted', [
                'original' => $originalNumber,
                'formatted' => $to
            ]);
        }

        // Try Semaphore first (primary provider)
        $semaphoreResult = $this->sendViaSemaphore($to, $message);
        if ($semaphoreResult['success']) {
            return $semaphoreResult;
        }

        // If Semaphore fails, return error
        return [
            'success' => false,
            'message' => 'SMS provider failed: ' . ($semaphoreResult['message'] ?? 'Unknown error'),
            'provider' => 'semaphore'
        ];
    }

    /**
     * Send SMS via Semaphore
     */
    protected function sendViaSemaphore($to, $message)
    {
        $apiKey = config('services.semaphore.api_key');
        $senderName = config('services.semaphore.sender_name', 'SEMAPHORE');

        if (empty($apiKey)) {
            Log::warning('Semaphore not configured', [
                'api_key_set' => !empty($apiKey),
                'sender_name' => $senderName
            ]);
            return [
                'success' => false,
                'message' => 'Semaphore API key not configured',
                'provider' => 'semaphore'
            ];
        }
        
        // Use SEMAPHORE as default if sender name is empty (always approved)
        if (empty($senderName)) {
            $senderName = 'SEMAPHORE';
            Log::info('Using default SEMAPHORE sender name (custom sender not configured)');
        }

        // Format phone number for Semaphore (Philippine format: 09XXXXXXXXX or 639XXXXXXXXX)
        $formattedNumber = $this->formatPhoneNumberForSemaphore($to);
        
        if (!$formattedNumber) {
            Log::warning('Failed to format phone number for Semaphore', [
                'original' => $to
            ]);
            return [
                'success' => false,
                'message' => 'Invalid phone number format for Semaphore',
                'provider' => 'semaphore'
            ];
        }

        Log::info('Sending SMS via Semaphore', [
            'sender_name' => $senderName,
            'to' => $formattedNumber,
            'original_to' => $to,
            'message_length' => strlen($message)
        ]);

        try {
            // Semaphore API uses form data, not JSON
            $response = Http::asForm()
                ->post('https://api.semaphore.co/api/v4/messages', [
                    'apikey' => $apiKey,
                    'number' => $formattedNumber,
                    'message' => $message,
                    'sendername' => $senderName
                ]);

            // Log the full response for debugging
            $responseBody = $response->body();
            $responseData = $response->json();
            
            Log::info('Semaphore API Response', [
                'status_code' => $response->status(),
                'response_body' => $responseBody,
                'parsed_response' => $responseData,
                'to' => $formattedNumber,
                'sender_name' => $senderName
            ]);

            if ($response->successful()) {
                // Semaphore API typically returns an array with message data
                // Success response example: [{"message_id": "12345", ...}]
                if (is_array($responseData)) {
                    // Check if first element has message_id (successful)
                    if (isset($responseData[0]) && is_array($responseData[0])) {
                        if (isset($responseData[0]['message_id'])) {
                            Log::info('Semaphore SMS sent successfully', [
                                'to' => $formattedNumber,
                                'message_id' => $responseData[0]['message_id'],
                                'full_response' => $responseData
                            ]);
                            return [
                                'success' => true,
                                'message' => 'SMS sent successfully',
                                'provider' => 'semaphore',
                                'message_id' => $responseData[0]['message_id']
                            ];
                        } elseif (isset($responseData[0]['status']) && $responseData[0]['status'] === 'QUEUED') {
                            // Sometimes Semaphore returns status: QUEUED instead of message_id
                            Log::info('Semaphore SMS queued successfully', [
                                'to' => $formattedNumber,
                                'status' => $responseData[0]['status'],
                                'full_response' => $responseData
                            ]);
                            return [
                                'success' => true,
                                'message' => 'SMS queued successfully',
                                'provider' => 'semaphore',
                                'status' => $responseData[0]['status'] ?? null
                            ];
                        }
                    }
                    
                    // Check for error in array response
                    if (isset($responseData[0]['message']) || isset($responseData[0]['error'])) {
                        $errorMsg = $responseData[0]['message'] ?? $responseData[0]['error'] ?? 'Unknown error';
                        Log::error('Semaphore SMS returned error in response', [
                            'to' => $formattedNumber,
                            'error' => $errorMsg,
                            'full_response' => $responseData
                        ]);
                        return [
                            'success' => false,
                            'message' => $errorMsg,
                            'provider' => 'semaphore'
                        ];
                    }
                } else {
                    // If response is not an array, log it
                    Log::warning('Semaphore returned unexpected response format', [
                        'to' => $formattedNumber,
                        'response_type' => gettype($responseData),
                        'response' => $responseData
                    ]);
                }
                
                // Fallback: if we got here but response was successful, assume it worked
                Log::info('Semaphore SMS likely sent (unexpected response format)', [
                    'to' => $formattedNumber,
                    'response' => $responseData
                ]);
                return [
                    'success' => true,
                    'message' => 'SMS sent (response format unclear)',
                    'provider' => 'semaphore',
                    'raw_response' => $responseData
                ];
            } else {
                // HTTP error status
                $error = $responseData ?? ['message' => 'HTTP Error'];
                $errorMessage = $error['message'] ?? ($error[0]['message'] ?? 'Semaphore API error');
                
                Log::error('Semaphore SMS failed (HTTP error)', [
                    'to' => $formattedNumber,
                    'error_message' => $errorMessage,
                    'full_response' => $responseData,
                    'status_code' => $response->status(),
                    'response_body' => $responseBody
                ]);
                
                return [
                    'success' => false,
                    'message' => $errorMessage,
                    'provider' => 'semaphore',
                    'status_code' => $response->status()
                ];
            }
        } catch (\Exception $e) {
            Log::error('Semaphore SMS exception', [
                'to' => $formattedNumber,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return [
                'success' => false,
                'message' => $e->getMessage(),
                'provider' => 'semaphore'
            ];
        }
    }

    /**
     * Format phone number for Semaphore API
     * Semaphore expects Philippine numbers in format: 09XXXXXXXXX (11 digits) or 639XXXXXXXXX (12 digits)
     */
    protected function formatPhoneNumberForSemaphore($phoneNumber)
    {
        // Remove all non-numeric characters
        $cleaned = preg_replace('/[^0-9]/', '', trim($phoneNumber));
        
        if (empty($cleaned)) {
            return null;
        }
        
        // If it's already in Philippine format starting with 09 (11 digits)
        if (preg_match('/^09\d{9}$/', $cleaned)) {
            return $cleaned; // 09XXXXXXXXX
        }
        
        // If it's in international format 639XXXXXXXXX (12 digits without +), convert to 09XXXXXXXXX
        if (preg_match('/^639(\d{9})$/', $cleaned)) {
            return '09' . substr($cleaned, 3); // Remove 63 and add 0
        }
        
        // If it's in E.164 format +63XXXXXXXXXX, extract the number
        // Check original phoneNumber to catch the + sign
        if (preg_match('/^\+63(\d{10})$/', $phoneNumber, $matches)) {
            // Check if the first digit is 9 (Philippine mobile)
            if (str_starts_with($matches[1], '9')) {
                return '0' . $matches[1]; // Add leading 0
            }
        }
        
        // If it starts with +63 but has 0 after (like +6309158279204)
        if (preg_match('/^\+?630(\d{9})$/', $phoneNumber, $matches)) {
            return '09' . $matches[1];
        }
        
        // For other formats, try to extract Philippine number
        // If 11 digits and starts with 9, add leading 0
        if (preg_match('/^9\d{10}$/', $cleaned)) {
            return '0' . $cleaned;
        }
        
        // If it's 10 digits starting with 9, it might be missing country code
        if (preg_match('/^9\d{9}$/', $cleaned)) {
            return '0' . $cleaned; // Add leading 0 for Philippine format
        }
        
        // If we can't format it properly, return null
        Log::warning('Could not format phone number for Semaphore', [
            'original' => $phoneNumber,
            'cleaned' => $cleaned
        ]);
        
        return null;
    }

    /**
     * Send SMS via Twilio (deprecated - kept for backward compatibility)
     */
    protected function sendViaTwilio($to, $message)
    {
        $accountSid = config('services.twilio.account_sid');
        $authToken = config('services.twilio.auth_token');
        $from = config('services.twilio.from');

        if (empty($accountSid) || empty($authToken) || empty($from)) {
            Log::warning('Twilio not configured', [
                'account_sid_set' => !empty($accountSid),
                'auth_token_set' => !empty($authToken),
                'from_set' => !empty($from)
            ]);
            return [
                'success' => false,
                'message' => 'Twilio not configured',
                'provider' => 'twilio'
            ];
        }

        // Log the exact request being sent to Twilio
        Log::info('Sending SMS via Twilio', [
            'from' => $from,
            'to' => $to,
            'message_length' => strlen($message),
            'account_sid' => substr($accountSid, 0, 8) . '...'
        ]);
        
        try {
            $response = Http::withBasicAuth($accountSid, $authToken)
                ->asForm()
                ->post("https://api.twilio.com/2010-04-01/Accounts/{$accountSid}/Messages.json", [
                    'From' => $from,
                    'To' => $to,
                    'Body' => $message
                ]);

            if ($response->successful()) {
                $data = $response->json();
                Log::info('Twilio SMS sent successfully', [
                    'to' => $to,
                    'sid' => $data['sid'] ?? null,
                    'status' => $data['status'] ?? null
                ]);
                return [
                    'success' => true,
                    'message' => 'SMS sent successfully',
                    'provider' => 'twilio',
                    'sid' => $data['sid'] ?? null
                ];
            } else {
                $error = $response->json();
                $errorMessage = $error['message'] ?? 'Twilio API error';
                $errorCode = $error['code'] ?? null;
                
                // Log the error for debugging
                Log::error('Twilio SMS failed', [
                    'to' => $to,
                    'error_code' => $errorCode,
                    'error_message' => $errorMessage,
                    'full_response' => $error
                ]);
                
                return [
                    'success' => false,
                    'message' => $errorMessage,
                    'provider' => 'twilio',
                    'error_code' => $errorCode
                ];
            }
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
                'provider' => 'twilio'
            ];
        }
    }

    /**
     * Send SMS via Vonage (formerly Nexmo)
     */
    protected function sendViaVonage($to, $message)
    {
        $apiKey = config('services.vonage.api_key');
        $apiSecret = config('services.vonage.api_secret');
        $from = config('services.vonage.from');

        if (empty($apiKey) || empty($apiSecret) || empty($from)) {
            return [
                'success' => false,
                'message' => 'Vonage not configured',
                'provider' => 'vonage'
            ];
        }

        try {
            $response = Http::withBasicAuth($apiKey, $apiSecret)
                ->asForm()
                ->post('https://rest.nexmo.com/sms/json', [
                    'from' => $from,
                    'to' => $to,
                    'text' => $message,
                    'type' => 'text'
                ]);

            if ($response->successful()) {
                $data = $response->json();
                
                // Vonage returns an array of messages
                if (isset($data['messages']) && count($data['messages']) > 0) {
                    $messageData = $data['messages'][0];
                    if ($messageData['status'] == '0') {
                        return [
                            'success' => true,
                            'message' => 'SMS sent successfully',
                            'provider' => 'vonage',
                            'message_id' => $messageData['message-id'] ?? null
                        ];
                    } else {
                        return [
                            'success' => false,
                            'message' => $messageData['error-text'] ?? 'Vonage API error',
                            'provider' => 'vonage',
                            'error_code' => $messageData['status'] ?? null
                        ];
                    }
                }
            }

            return [
                'success' => false,
                'message' => 'Vonage API error',
                'provider' => 'vonage'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
                'provider' => 'vonage'
            ];
        }
    }

    /**
     * Format phone number to E.164 format
     * Handles Philippine numbers (09XXXXXXXXX -> +639XXXXXXXXX)
     * and other common formats
     */
    protected function formatPhoneNumber($phoneNumber)
    {
        // Remove all non-numeric characters except +
        $cleaned = preg_replace('/[^0-9+]/', '', trim($phoneNumber));
        
        if (empty($cleaned)) {
            return null;
        }
        
        // If already in E.164 format (starts with +), validate and fix common issues
        if (str_starts_with($cleaned, '+')) {
            // Fix common issue: Philippine numbers stored as +09158279204 should be +639158279204
            if (preg_match('/^\+0(\d{10})$/', $cleaned, $matches)) {
                // This looks like a Philippine number with a leading 0 after +
                // Convert +09XXXXXXXXX to +639XXXXXXXXX
                return '+63' . $matches[1];
            }
            
            // Fix: +63 followed by 0 (like +6309158279204) -> +639158279204
            if (preg_match('/^\+630(\d{9})$/', $cleaned, $matches)) {
                return '+63' . $matches[1];
            }
            
            // Validate E.164 format: + followed by 1-15 digits (no leading zeros)
            if (preg_match('/^\+\d{1,15}$/', $cleaned)) {
                // Additional check: E.164 shouldn't have leading zeros after country code
                // But we'll let it pass and let Twilio validate
                return $cleaned;
            }
            return null;
        }
        
        // Handle Philippine numbers: 09XXXXXXXXX -> +639XXXXXXXXX
        if (preg_match('/^09\d{9}$/', $cleaned)) {
            // Replace leading 0 with +63
            return '+63' . substr($cleaned, 1);
        }
        
        // Handle Philippine numbers starting with 63: 639XXXXXXXXX -> +639XXXXXXXXX
        if (preg_match('/^63\d{10}$/', $cleaned)) {
            return '+' . $cleaned;
        }
        
        // Handle US/Canada numbers: 10 digits starting with 1
        if (preg_match('/^1\d{10}$/', $cleaned)) {
            return '+' . $cleaned;
        }
        
        // Handle US/Canada numbers: 10 digits -> +1XXXXXXXXXX
        if (preg_match('/^\d{10}$/', $cleaned)) {
            // Assume US/Canada by default (you might want to make this configurable)
            return '+1' . $cleaned;
        }
        
        // For other numbers, try adding + if it looks like an international number
        if (strlen($cleaned) >= 10 && strlen($cleaned) <= 15) {
            return '+' . $cleaned;
        }
        
        // If we can't format it, return null
        return null;
    }
}

