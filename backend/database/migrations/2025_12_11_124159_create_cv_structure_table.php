<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        //Önéletrajzok tábla
        Schema::create('cvs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('teachers');
            $table->foreignId('template_id')->nullable()->constrained('templates');
            $table->boolean('long_form')->default(false); // 0=Rövid, 1=Hosszú, alapértelmezett=0
            $table->enum('language', ['hu', 'en'])->default('hu');
            $table->enum('status', ['saved', 'finalized'])->default('saved');
            $table->timestamps();
        });

        //Önéletrajz szakaszainak típusa tábla
        Schema::create('sections_type', function (Blueprint $table) {
            $table->id();
            $table->string('section_name', 100)->unique();
            $table->string('section_name_en', 100)->uniqid();
            $table->string('type_description', 255)->nullable();
            $table->timestamps();
        });

        //Önéletrajz tartalom tábla
        Schema::create('cv_contents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cv_id')->constrained('cvs')->onDelete('cascade');
            $table->foreignId('section_id')->constrained('sections_type');
            $table->text('content_text');
            $table->integer('sort_order')->default(0); //a tartalmi rész sorrendje, hogyan jelenjen meg
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cv_contents');
        Schema::dropIfExists('cvs');
        Schema::dropIfExists('sections_type');
    }
};
