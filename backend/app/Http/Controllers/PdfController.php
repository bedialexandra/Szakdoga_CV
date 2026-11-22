<?php
namespace App\Http\Controllers;

use App\Models\Cv;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use App\Models\CVContent;
use App\Models\Section;
use Illuminate\Support\Facades\DB;

class PdfController extends Controller
{
    public function showPdf(Request $request, $id)
    {
        $cv = Cv::findOrFail($id);

        $templateView = $request->query('template', 'templates.university1_short');

        // Lekéri a konkrét önéletrajzhoz tartozó összes tartalmi elemet
        $contents = DB::table('cv_contents')->where('cv_id', $id)->get();


        // Átalakítja egy könnyen kezelhető tömbbé
        $formattedContents = [];
        foreach ($contents as $c) {
            $formattedContents[$c->section_id] = json_decode($c->content_text, true);
        }
        $allSections = DB::table('sections_type')->orderBy('id')->get();


        $template = DB::table('templates')->where('id', 1)->first();


        $pdf=  Pdf::loadView($template->template_view, [
            'cv' => $cv,
            'data' => $formattedContents, // Ezt adja át a Blade-nek
            'sections' => $allSections
        ]);

        return $pdf->stream('oneletrajz.pdf');
    }

    public function generatePdf(Request $request){
        $ids = explode(',', $request->query('ids'));
        $templateView = $request->query('template');
        $template=DB::table('templates')->where('template_view', $templateView)->first();
        $sections = DB::table('sections_type')->orderBy('id')->get();

        $cvs = Cv::with('user')->whereIn('id', $ids)->get();

        $allData = [];
        foreach($cvs as $cv){
            $contents = DB::table('cv_contents')->where('cv_id', $cv->id)->get();

            $formatted = [];
            foreach($contents as $content){
                $decoded = json_decode($content->content_text, true);
                if(json_last_error() !== JSON_ERROR_NONE){
                    $formatted[$content->section_id] = $content->content_text;
                } else{
                    $formatted[$content->section_id] = $decoded;
                }

            }
            $allData[$cv->id] = $formatted;
        }
        $sections=DB::table('sections_type')->orderBy('id')->get();

        $pdf = Pdf::loadView($templateView, [
            'cvs' => $cvs,
            'allData' => $allData,
            'sections' => $sections,

        ]);

        return $pdf->stream('oneletrajt.pdf');
    }


}
