<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Models\Teacher;
use App\Models\CV;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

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


    public function uploadProfilePicture(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $user = auth()->user();
        $teacher = $user->teacher;

        // Ellenőrzés: Létezik-e oktatói profil?
        if (!$teacher) {
            return response()->json(['message' => 'Oktatói profil nem található.'], 404);
        }

        try {
            // Régi kép törlése, ha létezik
            if ($teacher->profile_image_path && Storage::disk('public')->exists($teacher->profile_image_path)) {
                Storage::disk('public')->delete($teacher->profile_image_path);
            }

            // Új kép mentése
            $path = $request->file('image')->store('profile_images', 'public');

            // Adatbázis frissítése
            $teacher->update([
                'profile_image_path' => $path,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Profilkép sikeresen feltöltve!',
                'image_url' => asset('storage/' . $path)
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Hiba történt a kép mentése során.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

}
