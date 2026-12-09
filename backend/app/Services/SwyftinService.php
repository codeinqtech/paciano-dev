<?php

namespace App\Services;

use App\Models\Enquiry;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class SwyftinService
{
    public function sendEnquiry(Enquiry $enquiry): array
    {
        $response = Http::withHeaders([
            'Authorization' => config('services.swyftin.authorization'),
            'Accept' => 'application/json',
        ])
        ->timeout(30)
        ->post(config('services.swyftin.url'), [
            'contact' => $enquiry->phone,
            'message_name' => config('services.swyftin.message_name'),
            'message_type' => 'Canned Message',
            'customer' => [
                'name' => $enquiry->name,
                'email' => $enquiry->email,
                'how_may_we_help' => $enquiry->message,
                'origin'    => 'Website',
            ],
        ]);

        if ($response->failed()) {
            throw new RuntimeException(
                'Swyftin API Error: ' . $response->body()
            );
        }

        return $response->json() ?? [];
    }
}