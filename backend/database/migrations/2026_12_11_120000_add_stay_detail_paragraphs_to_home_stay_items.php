<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('home_stay_items')) {
            return;
        }

        Schema::table('home_stay_items', function (Blueprint $table) {
            if (! Schema::hasColumn('home_stay_items', 'detail_paragraph_1')) {
                $table->text('detail_paragraph_1')->nullable()->after('description');
            }
            if (! Schema::hasColumn('home_stay_items', 'detail_paragraph_2')) {
                $table->text('detail_paragraph_2')->nullable()->after('detail_paragraph_1');
            }
        });

        // Existing `description` was shown on both home and stay page — copy to stay paragraphs once.
        $rows = DB::table('home_stay_items')
            ->select('id', 'slug', 'description', 'detail_paragraph_1', 'detail_paragraph_2')
            ->get();

        foreach ($rows as $row) {
            if ($row->description && ! $row->detail_paragraph_1) {
                DB::table('home_stay_items')
                    ->where('id', $row->id)
                    ->update(['detail_paragraph_1' => $row->description]);
            }

            if (
                $row->slug === 'riverside'
                && ! $row->detail_paragraph_2
            ) {
                DB::table('home_stay_items')
                    ->where('id', $row->id)
                    ->update([
                        'detail_paragraph_2' => 'Thoughtfully designed with refined finishes, generous space and private balconies that frame the river and mountains — inviting you to slow down and stay a little longer.',
                    ]);
            }

            if (
                $row->slug === 'family'
                && ! $row->detail_paragraph_2
            ) {
                DB::table('home_stay_items')
                    ->where('id', $row->id)
                    ->update([
                        'detail_paragraph_2' => 'With room for everyone to unwind, shared views of the landscape and comforts that make longer stays effortless, it is a place where memories gather naturally.',
                    ]);
            }
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('home_stay_items')) {
            return;
        }

        Schema::table('home_stay_items', function (Blueprint $table) {
            if (Schema::hasColumn('home_stay_items', 'detail_paragraph_2')) {
                $table->dropColumn('detail_paragraph_2');
            }
            if (Schema::hasColumn('home_stay_items', 'detail_paragraph_1')) {
                $table->dropColumn('detail_paragraph_1');
            }
        });
    }
};