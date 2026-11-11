<?php

use Illuminate\Http\Request;
use App\Models\Teacher;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CVController;
use App\Http\Controllers\TemplateController;
use App\Http\Controllers\PdfController;


//http://127.0.0.1:8000/api/login
Route::post('/login', [AuthController::class, 'login'])->name('login');

Route::get('/teacher/cv/generatepdf', [PdfController::class, 'generatePdf']);

// VÉDETT ÚTVONALAK (Token alapú hitelesítés)
// Az 'auth:sanctum' middleware ellenőrzi, hogy érvényes Bearer Token szerepel-e a fejlécben.
Route::middleware('auth:sanctum')->group(function () {

    // Aktuális felhasználó adatainak lekérése (szerepkör és név)
    Route::get('/user', function (Request $request) {

        return response()->json([
            'user' => $request->user(),
            'teacher' => $request->user()->teacher
        ]);
    });

    // Oktató
    Route::prefix('teacher')->group(function () {

        Route::middleware('role:teacher,admin')->group(function(){
            // Irányítópult adatok lekérése (CV-k listája)
            Route::get('/dashboard', [TeacherController::class, 'index']);

            Route::post('/profile-image', [TeacherController::class, 'uploadProfilePicture']);

            // Hozzáférés a CV-khez
            Route::prefix('cv')->group(function (){


                Route::get('/sections', [CVController::class, 'getSections']);

                Route::get('/show/{id}', [CVController::class, 'show']);
                Route::put('/update/{id}', [CVController::class, 'update']);
                Route::delete('/delete/{id}', [CVController::class, 'destroy']);
                Route::post('/finalize/{id}', [CVController::class, 'finalize']);
                //Route::get('/preview/{id}', [PdfController::class, 'showPdf']);

                Route::get('/templates', [TemplateController::class, 'index']);
                //Route::get('/{cv}/generate', [\App\Http\Controllers\CVController::class, 'generatePdf']);


            });
        });

        Route::middleware('role:teacher')->group(function (){
            // Hozzáférés a CV-khez
            Route::prefix('cv')->group(function (){
                Route::post('/store', [CVController::class, 'storeCv']);


            });
        });





    });

    // Admin
    // Az 'admin' alias a Kernel.php-ban regisztrált AdminMiddleware-t jelenti.
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'index']);

        Route::get('/teacher-dashboard/{id}', [AdminController::class, 'showTeacherCvs']);
    });

});
