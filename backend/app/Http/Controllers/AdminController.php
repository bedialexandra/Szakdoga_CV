<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\Auth;

use Illuminate\Http\Request;
use App\Models\Teacher;
use App\Models\CV;

class AdminController extends Controller
{
    // Admin irányítópult statisztikák és a legfrissebb CV-k
    public function index()
    {



        $teacherCount = Teacher::count();
        $cvCount = CV::count();

        // Az összes Oktatót kérjük le a User adataikkal
        $teachers = Teacher::with('user')->get();

        return response()->json([
            'success' => true,
            'stats' => [
                'teacherCount' => $teacherCount,
                'cvCount' => $cvCount,
            ],
            'teachers' => $teachers // Teachers-t küldünk
        ]);
    }

    // Oktatók listázása JSON-ben
    public function listTeachers()
    {



        $teachers = Teacher::with('user')->get();
        return response()->json([
            'success' => true,
            'teachers' => $teachers
        ]);
    }

    // Egy adott oktató CV-jei
    public function showTeacherCvs(/*Teacher $teacher*/ $id)
    {

        // 1. Ellenőrizd, hogy az útvonal nincs-e duplán védve az api.php-ban
        // 2. A kontrollerben az admin ellenőrzés:
        if (Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Tiltott terület'], 403);
        }

        $teacher = Teacher::with('user', 'cvs')->findOrFail($id);
        return response()->json([
            'teacher' => $teacher->user,
            'cvs' => $teacher->cvs
        ]);

        /*$teacher = Teacher::with(['user', 'cvs'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'user_name' => $teacher->user->name,
            'cvs' => $teacher->cvs,
            'is_admin_view' => true
        ]);*/

        // A kapcsolatot betöltve adjuk vissza
        /*$cvs = $teacher->cvs;
        return response()->json([
            'success' => true,
            'teacher' => $teacher->load('user'),
            'cvs' => $cvs
        ]);*/
    }
}
