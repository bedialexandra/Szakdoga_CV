<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Cv;
use App\Models\CvContent;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CVController extends Controller
{


    public function show($id)
    {

        //try {
            $user = Auth::user();

            // Itt a 'teacher.user' kapcsolatot is betöltjük (Eager Loading)
            $query = Cv::with(['contents', 'teacher.user']);

            if ($user->role !== 'admin') {
                $query->whereHas('teacher', function($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            }

            $cv = $query->findOrFail($id);

            $formattedContents = [];
            foreach ($cv->contents as $content) {
                $formattedContents[$content->section_id] = $content->content_text;
            }

            $response = $cv->toArray();
            $response['contents'] = $formattedContents;

            // Hozzáadjuk az oktató adatait a válaszhoz, hogy a frontend ezt használhassa
            $response['teacher_name'] = $cv->teacher->user->name;
            $response['teacher_neptun'] = $cv->teacher->neptun;

            return response()->json($response);

            // 1. Ellenőrizzük, hogy be van-e jelentkezve a biztonság kedvéért
            /*if (!$user) {
                return response()->json(['message' => 'Nincs bejelentkezve'], 401);
            }

            // 2. Lekérdezés összeállítása
            $query = Cv::with(['contents', 'teacher.user']);

            // Ha az illető NEM admin, akkor szűrünk a saját tanári profiljára
            if ($user->role !== 'admin') {
                $query->whereHas('teacher', function($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            }

            // 3. Rekord keresése
            $cv = $query->find($id);

            if (!$cv) {
                return response()->json(['message' => 'Önéletrajz nem található vagy nincs hozzá jogosultsága'], 404);
            }

            // 4. Formázás (Szekciók rendszerezése)
            $formattedContents = [];
            if ($cv->contents) {
                foreach ($cv->contents as $content) {
                    $formattedContents[$content->section_id] = $content->content_text;
                }
            }

            $response = $cv->toArray();
            $response['contents'] = $formattedContents;

            return response()->json($response);

        } catch (\Exception $e) {
            // Ez segít látni a pontos hibát a Network tabon a "Preview" fülön!
            return response()->json([
                'success' => false,
                'message' => 'Szerver hiba: ' . $e->getMessage()
            ], 500);
        }*/


        // Lekérjük a CV-t a tartalmakkal együtt
        /*$cv = Cv::with('contents')->whereHas('teacher', function($query){
            $query->where('user_id', Auth::id());
        })->findOrFail($id);

        // Átalakítjuk a contents listát egy kulcs-érték páros objektummá
        // Így a frontendnek nem kell keresgélnie: [id] => tartalom
        $formattedContents = [];
        foreach ($cv->contents as $content) {
            $formattedContents[$content->section_id] = $content->content_text;
        }

        // Kicseréljük a gyűjteményt a formázott objektumra a válaszban
        $response = $cv->toArray();
        $response['contents'] = $formattedContents;

        return response()->json($response);*/
    }

    public function storeCv(Request $request) {
        $user = $request->user();

        // Ha admin próbálkozna, utasítsuk el (vagy kezeljük le)
        if ($user->role === 'admin') {
            return response()->json(['success' => false, 'message' => 'Admin nem hozhat létre CV-t'], 403);
        }

        //$teacher = $user->teacher;

        $request->validate([
            'language' => 'required|in:hu,en',
            'long_form' => 'required',
            'template_id' => 'nullable|integer',
            'contents' => 'required|array',

        ]);

        try {
            return DB::transaction(function () use ($request, $user) {
                //$user = Auth::user();
                //$teacherId=null;
                // Megkeressük a tanár rekordot a user_id alapján
                $teacher = DB::table('teachers')->where('user_id', $user->id)->first();

                if (!$teacher) {
                    return response()->json(['success' => false, 'message' => 'Tanár profil nem található'], 404);
                }



                // 1. Létrehozzuk a CV rekordot
                $cvId = DB::table('cvs')->insertGetId([
                    'teacher_id' => $teacher->id,
                    'template_id' => $request->template_id ?? 1,
                    'long_form' => $request->long_form,
                    'language' => $request->language,
                    'status' => 'saved',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // 2. Elmentjük a szekciók tartalmait a cv_contents táblába
                foreach ($request->contents as $sectionId => $text) {
                    if (/*!empty($text)*/ $text !== null && $text !== '') { // Csak azt mentjük, ami nem üres

                        $finalText = is_array($text) || is_object($text)
                            ? json_encode($text, JSON_UNESCAPED_UNICODE)
                            : $text;

                        DB::table('cv_contents')->insert([
                            'cv_id' => $cvId,
                            'section_id' => $sectionId,
                            'content_text' => $finalText,
                            'sort_order' => $sectionId, // Alapértelmezett sorrend a szekció ID alapján
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }
                }

                return response()->json([
                    'success' => true,
                    'message' => 'Önéletrajz sikeresen mentve!',
                    'cv_id' => $cvId
                ]);
            });
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Hiba történt: ' . $e->getMessage()
            ], 500);
        }

        //return response()->json(['success' => true, 'cv_id' => $cv->id]);
    }

    // CV frissítése
    public function update(Request $request, $id)
    {
        $cv = Cv::findOrFail($id);
        $user=auth()->user();

        if($cv->status==='finalized' && $user->role !== 'admin'){
            return response()->json(['message' => "Ezt az önéletrajzot véglegesítette, nem lehet módosítani."]);
        }

        try {
            return DB::transaction(function () use ($request, $cv) {
                // 1. Alapadatok frissítése
                $cv->update([
                    'language' => $request->language,
                    'long_form' => $request->long_form,
                    'template_id' => $request->template_id ?? 1,
                ]);

                // 2. Adatok előkészítése
                $contents = $request->contents;

                // HA a frontend stringként küldte a JSON-t, alakítsuk vissza tömbbé
                if (is_string($contents)) {
                    $contents = json_decode($contents, true);
                }

                // Csak akkor törlünk és mentünk, ha érvényes adatunk van
                if (!empty($contents) && is_array($contents)) {

                    // Régi tartalmak törlése
                    $cv->contents()->delete();

                    // Új tartalmak mentése
                    foreach ($contents as $sectionId => $value) {
                        if ($value !== null) {
                            // Ha a value tömb (lista), JSON-né alakítjuk az adatbázis számára
                            $finalText = is_array($value) ? json_encode($value, JSON_UNESCAPED_UNICODE) : $value;

                            $cv->contents()->create([
                                'section_id' => (int)$sectionId,
                                'content_text' => $finalText,
                                'sort_order' => (int)$sectionId
                            ]);
                        }
                    }

                    return response()->json(['success' => true, 'message' => 'Sikeres frissítés']);
                }

                throw new \Exception("A küldött tartalom üres vagy érvénytelen formátumú.");
            });
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Hiba: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getSections(Request $request) {


        $lang = $request->query('lang', 'hu');
        $isLong = $request->query('long_form') == '1';
        $shortIds = [1, 8, 2, 3, 6, 9, 7];

        $query = DB::table('sections_type');

        if (!$isLong) {
            $query->whereIn('id', $shortIds);
            // Sorrendbe rakjuk, ahogy kérted: Személyes adatok, Elérhetőség, Tanulmányok...
            $query->orderByRaw("FIELD(id, 1, 2, 3, 6, 7, 9, 8)");
        } else {
            // Hosszú verziónál minden kell
            $query->orderBy('id', 'asc');
        }

        $sections = $query->get()->map(function($section) use ($lang) {
            return [
                'id' => $section->id,
                'section_name' => ($lang === 'en') ? $section->section_name_en : $section->section_name

            ];
        });

        return response()->json($sections);
    }

    public function destroy($id)
    {
        $cv = Cv::whereHas('teacher', function($query){
            $query->where('user_id', Auth::id());
        })->findOrFail($id);

        $cv->delete(); // Ez törli a kapcsolódó cv_contents sorokat is, ha be van állítva a cascade törlés!

        return response()->json(['success' => true]);
    }

    public function finalize($id){

        $user = auth()->user();

        // 1. Lekérdezés indítása
        $query = Cv::query();

        // 2. Ha NEM admin, akkor csak a sajátját engedjük
        if ($user->role !== 'admin') {
            $query->whereHas('teacher', function($q) use ($user) {
                $q->where('user_id', $user->id);
            });
        }

        // 3. Megkeressük a CV-t (vagy 404, ha nincs meg/nincs jog)
        $cv = $query->findOrFail($id);

        // Keressük meg a CV-t, ellenőrizve, hogy a tanárhoz tartozik-e
        /*$cv = Cv::whereHas('teacher', function($query) {
            $query->where('user_id', auth()->id());
        })->findOrFail($id);*/

        // Státusz átírása
        $cv->status = 'finalized';
        $success = $cv->save(); // Vagy $cv->update(['status' => 'finalized']);

        if ($success) {
            return response()->json([
                'success' => true,
                'message' => 'Önéletrajz véglegesítve!',
                'new_status' => $cv->status
            ]);
        }

        return response()->json(['success' => false, 'message' => 'Nem sikerült a mentés.'], 500);
    }
}
