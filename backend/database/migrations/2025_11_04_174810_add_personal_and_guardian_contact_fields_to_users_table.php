<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('personal_contact_person')->nullable()->after('email');
            $table->string('personal_contact_number')->nullable()->after('personal_contact_person');
            $table->string('guardian_contact_person')->nullable()->after('contact_number');
            $table->string('guardian_contact_number')->nullable()->after('guardian_contact_person');
        });

        // Migrate existing data: copy current contact_person and contact_number to personal fields
        DB::statement('UPDATE users SET personal_contact_person = contact_person, personal_contact_number = contact_number WHERE personal_contact_person IS NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['personal_contact_person', 'personal_contact_number', 'guardian_contact_person', 'guardian_contact_number']);
        });
    }
};
