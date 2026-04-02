<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Template; // Fontos importálni a modellt

class TemplateController extends Controller
{
    public function index()
    {
        // Az összes sablon lekérdezése az adatbázisból
        $templates = Template::all();

        return response()->json([
            'success' => true,
            'templates' => $templates
        ]);
    }
}
