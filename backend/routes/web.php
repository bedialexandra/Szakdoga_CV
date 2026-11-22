<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CVController;
use App\Http\Controllers\PdfController;
use App\Http\Controllers\AuthController;

Route::get('/', function () {
    return view('welcome');
});



Route::middleware(['auth'])->group(function () {

    // Oktató: saját CV kezelése
    Route::prefix('teacher')->group(function () {
        Route::get('/dashboard', [TeacherController::class, 'index'])->name('teacher.dashboard');
    });

    // Admin
    Route::middleware(['admin'])->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'index'])->name('admin.dashboard');

        // Összes oktató listázása és egyedi önéletrajzok szerkesztése
        Route::get('/teachers', [AdminController::class, 'listTeachers'])->name('admin.teachers.list');
        Route::get('/teachers/{teacher}/cvs', [AdminController::class, 'showTeacherCvs'])->name('admin.teachers.cvs');

        // Összes önéletrajz tömeges generálása
        Route::post('/generate-all', [AdminController::class, 'generateAllPdfs'])->name('admin.generate.all');
    });

});
