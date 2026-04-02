<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Models\Teacher;
use App\Models\CV;
use Illuminate\Support\Facades\DB;

class TeacherController extends Controller
{
    // Megjeleníti az oktató saját önéletrajzait
    public function index()
    {
        // A bejelentkezett felhasználó lekérése
        $user = Auth::user();

        if ($user->role !== 'teacher') {

             return response()->json(['message' => 'Hozzáférés megtagadva.'], 403);
        }

        // Az Oktató modellek és CV-k lekérése
        try {
            // A Teacher modell lekérése az User modellből (feltételezzük az 1:1 relációt)
            $teacher = $user->teacher;

            if (!$teacher) {
                return response()->json(['message' => 'Nincs hozzárendelt oktatói profil.'], 404);
            }

            // Lekéri a teacher_id alapján az összes CV-t
            $cvs = CV::where('teacher_id', $teacher->id)->get();

            // Válasz küldése a React frontendnek
            return response()->json([
                'success' => true,
                'user_name' => $user->name,
                'cvs' => $cvs,
            ]);

        } catch (\Exception $e) {
            // Hiba kezelése (pl. adatbázis hiba)
            return response()->json([
                'message' => 'Hiba történt az adatok lekérdezésekor.',
                'error' => $e->getMessage()
            ], 500);
        }
    }


}
