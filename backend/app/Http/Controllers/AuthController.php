<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {

        $neptun = $request->neptun;
        $password = $request->password;

        $user = User::where('neptun', $neptun)->first();

        // Felhasználó ellenőrzése
        /*if (!$user || !Auth::attempt(['neptun' => $neptun, 'password' => $password])) {

             if (!Auth::attempt(['neptun' => $neptun, 'password' => $password])) {
                 return response()->json([
                     'success' => false,
                     'message' => 'Hibás Neptun kód vagy jelszó.'
                 ], 401);
             }


             $user = Auth::user();
        }*/

        if (!$user || !Hash::check($password, $user->password)) { // <-- Jelszó ellenőrzése Hash::check-kel
            return response()->json([
                'success' => false,
                'message' => 'Hibás Neptun kód vagy jelszó.',
            ], 401);
        }

        // Token generálása
        $token = $user->createToken('auth_token')->plainTextToken;

        // Válasz küldése a frontendnek
        return response()->json([
            'success' => true,
            'token' => $token,
            'role' => $user->role,
            'message' => 'Sikeres bejelentkezés.'
        ]);
    }
}
