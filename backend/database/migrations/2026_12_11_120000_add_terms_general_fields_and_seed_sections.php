<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('terms_and_conditions', function (Blueprint $table) {
            $table->string('last_updated', 120)->nullable()->after('content');
            $table->text('contact_help_text')->nullable()->after('last_updated');
            $table->string('contact_email', 190)->nullable()->after('contact_help_text');
        });

        $intro = 'By using our website, services, or making a booking at Paciano, you agree to the following terms and conditions.';

        $helpText = 'For any questions or clarification regarding our bookings, payments, cancellations, or terms of stay, our team will be happy to assist you.';

        $row = DB::table('terms_and_conditions')->where('id', 1)->first();

        if (! $row) {
            DB::table('terms_and_conditions')->insert([
                'id' => 1,
                'banner' => null,
                'content' => $intro,
                'last_updated' => '19 November 2026',
                'contact_help_text' => $helpText,
                'contact_email' => 'info@paciano.in',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            DB::table('terms_and_conditions')->where('id', 1)->update([
                'content' => $row->content ?: $intro,
                'last_updated' => $row->last_updated ?? '19 November 2026',
                'contact_help_text' => $row->contact_help_text ?? $helpText,
                'contact_email' => $row->contact_email ?? 'info@paciano.in',
                'updated_at' => now(),
            ]);
        }

        $sectionCount = DB::table('terms_and_condition_sections')
            ->where('terms_and_condition_id', 1)
            ->count();

        if ($sectionCount > 0) {
            return;
        }

        $sections = [
            [
                'icon' => 'clock-3',
                'label' => 'Check-in/Check-Out timing',
                'content' => "Check-in Time: 1:00 PM\nCheck-out Time: 11:00 AM",
            ],
            [
                'icon' => 'clock-3',
                'label' => 'Early Check-in Policy',
                'content' => 'Early check-in is subject to room availability and will incur a charge of Rs. 750.00/- per hour, applicable for a maximum of 4 hours. In the event that you arrive earlier than the permissible early check-in window, the full nightly rate may apply.',
            ],
            [
                'icon' => 'log-out',
                'label' => 'Late Checkout Policy',
                'content' => 'Late checkouts between 12 noon and before 4 pm will be charged Rs. 750.00/- per hour. After 4pm, guests will be charged one night’s room rate.',
            ],
            [
                'icon' => 'users-round',
                'label' => 'Family Plan Policy',
                'content' => "One Children age 6 and under, sleep free in existing room bedding. Rollaway is charged INR 1000+ taxes per person per night. The maximum number of extra beds/children's cots permitted in a room is One.",
            ],
            [
                'icon' => 'id-card',
                'label' => 'ID Requirement',
                'content' => "For security purposes, valid Indian Government approved photo identification with address is required at check-in for all guests occupying the room. Acceptable forms include a driver's license, passport, or other Government-approved ID.",
            ],
            [
                'icon' => 'car-front',
                'label' => 'Parking Policy',
                'content' => 'Parking is at the owners\' risk. Overnight parking is available only for in-house guests free of cost after stipulated security checks. The hotel is not liable in the case of theft of or damage to any vehicle or contents.',
            ],
            [
                'icon' => 'cigarette',
                'label' => 'Smoking Policy',
                'content' => 'Smoking in Guest room, Public area will attract a penalty of 5,000.00/- INR per occurrence + applicable GST.',
            ],
            [
                'icon' => 'wallet-cards',
                'label' => 'Payment Policy',
                'content' => 'At the time of Check in, Hotel will collect Room and taxes with approved credit card provided at check in or alternative mode of payment provided for the entire stay reserved. Physical presence of the card holder may be required.',
            ],
            [
                'icon' => 'utensils-crossed',
                'label' => 'Outside Food and Beverage Policy',
                'content' => 'Hotel does not allow outside food and beverages to be brought in the hotel. Outside food and beverage consumption by resident guests is considered on their risk and hotel will not be liable for any damage or health concerns.',
            ],
            [
                'icon' => 'user-round-check',
                'label' => 'Visitor Policy',
                'content' => 'Hotel does not allow outside visitors, who are not registered with the hotel as occupants inside the guest room corridor or guest rooms. Guests meetings and entertainments are permitted in public areas only.',
            ],
            [
                'icon' => 'paw-print',
                'label' => 'Pet Policy',
                'content' => 'We are happy to welcome your traveling pet companions only with prior intimation. Pets are allowed to stay with pet owners only in room but pets are not allowed in the bed, sofa or chairs.',
            ],
            [
                'icon' => 'waves',
                'label' => 'Swimming Pool and Hotel Facility Use Policy',
                'content' => 'Use of recreational facilities, such as the pool, is governed by minimum age requirements. As a general guideline, these services can only be used or requested by guests 15 years of age and above.',
            ],
            [
                'icon' => 'shield-check',
                'label' => 'Security Policy',
                'content' => 'The hotel reserves the right of admission. For security reasons, all rooms will be checked once every 24 hours for occupation and usage. Duplicate keys to the guest room will not be issued without the guest\'s presence.',
            ],
            [
                'icon' => 'trees',
                'label' => 'Natural Landscaping Disclaimer',
                'content' => 'Hotel is located in dense green landscaped land. The hotel has vast open area. Due to its natural landscape the hotel residents / guests / employees may face concerns with flora and fauna from time to time.',
            ],
            [
                'icon' => 'scale',
                'label' => 'Dispute Resolution and Jurisdiction',
                'content' => 'If any dispute or differences of opinion arise between the client / guests in relation to or in connection with Paciano, they will undertake negotiation in good faith with a view to resolve the matter amicably.',
            ],
        ];

        $now = now();

        foreach ($sections as $index => $section) {
            DB::table('terms_and_condition_sections')->insert([
                'terms_and_condition_id' => 1,
                'icon' => $section['icon'],
                'label' => $section['label'],
                'content' => $section['content'],
                'is_active' => true,
                'sort_order' => $index,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('terms_and_conditions', function (Blueprint $table) {
            $table->dropColumn(['last_updated', 'contact_help_text', 'contact_email']);
        });
    }
};