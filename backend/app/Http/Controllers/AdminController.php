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

        // Az összes Oktatót lekéri a User adataikkal
        $teachers = Teacher::with('user')->get();

        return response()->json([
            'success' => true,
            'stats' => [
                'teacherCount' => $teacherCount,
                'cvCount' => $cvCount,
            ],
            'teachers' => $teachers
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
    public function showTeacherCvs( $id)
    {

        //Ellenőrzi az admin szerepkört
        if (Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Tiltott terület'], 403);
        }

        $teacher = Teacher::with('user', 'cvs')->findOrFail($id);
        return response()->json([
            'teacher' => $teacher->user,
            'cvs' => $teacher->cvs
        ]);


    }
}
