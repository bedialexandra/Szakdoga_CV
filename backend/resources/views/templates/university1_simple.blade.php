

<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <style>
        /* Alapstílusok */
        body { font-family: 'DejaVu Sans', sans-serif; line-height: 1.2; color: #333; margin: 0; padding: 0; }
        html, body { height: 100%; margin: 0; padding: 0; }

        /* Oldaltörés kezelése többes generálásnál */
        .cv-container { page-break-after: avoid; padding: 30px;}
        .cv-container:last-child { page-break-after: avoid; }
        .content-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .section-row {
            vertical-align: top;
            padding-bottom: 20px; /* Minimum távolság a szekciók között */
        }

        /* Fejléc stílusa az új PANTONE 376 C (#A1C038) színnel */
        .header {
            border-bottom: 4px solid #A1C038;
            padding-bottom: 25px;
            margin-bottom: 25px;
            display: table;
            width: 100%;
        }
        .header-logo {
            display: table-cell;
            vertical-align: middle;
            width: 80px; /* Logó szélessége */
        }
        .header-text {
            display: table-cell;
            vertical-align: middle;
            padding-left: 40px;
        }

        /*Profilkép*/
        .header-avatar {
            display: table-cell;
            vertical-align: middle;
            text-align: right;
            width: 90px;
        }
        .profile-img {
            width: 85px;
            height: 85px;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid #A1C038;
        }

        .name {
            font-size: 26px;
            color: #333;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .title-dept { font-size: 12px;
            color: #4b5e1a;
            font-weight: bold;
            margin-top: 2px;
        }
        .header-info {
            font-size: 11px;
            color: #666;
            margin-top: 6px;
        }
        .header-info strong {
            color: #A1C038;
        }

        /* Szekció címek a megadott zöld kiemeléssel */
        .section-title {
            background: #f1f8e4; /* Halványított zöld a háttérnek */
            padding: 8px 12px;
            font-weight: bold;
            margin-top: 22px;
            border-left: 5px solid #A1C038;
            color: #4b5e1a; /* Sötétebb zöld a szövegnek az olvashatóságért */
            font-size: 14px;
            text-transform: uppercase;
        }

        .content {
            flex-grow: 1;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }

        .section-wrapper {
            margin-bottom: 5px;
        }

        .section-body {
            margin-top: 10px;
            padding-left: 5px;
        }
        ul {
            margin: 5px 0;
            padding-left: 20px;
            list-style-type: square;
            color: #A1C038;
        }
        ul li span {
            color: #333;
        } /* A felsorolás jele zöld, a szöveg fekete marad */
        p {
            margin: 5px 0;
        }

        .contact-divider {
            color: #A1C038;
            margin: 0 5px;
            font-weight: bold;
        }
    </style>
</head>
<body>

@foreach($cvs as $cv)
    <div class="cv-container">
        @php
            $data = $allData[$cv->id] ?? [];
            $personal = $data[1] ?? null;
            $contact = $data[8] ?? null;
            $teacher =$cv->teacher;


            // Fordítás a fejléchben
            $labelTel = ($cv->language == 'en') ? 'Tel:' : 'Tel:';
            $labelOffice = ($cv->language == 'en') ? 'Office:' : 'Iroda:';
            $labelNeptun = ($cv->language == 'en') ? 'Neptun ID:' : 'Neptun:';
            $labelEmail = ($cv->language == 'en') ? 'Email:' : 'Email:';

            //Profilkép útvonala
            $profileImagePath = null;
            if (!empty($teacher->profile_image_path)) {
                $fullPath = storage_path('app/public/' . $teacher->profile_image_path);
                if (file_exists($fullPath)) {
                    $profileImagePath = $fullPath;
                }
            }
        @endphp

        <div class="header">
            <div class="header-logo">
               <img src="{{ resource_path('images/IVK_hun.png') }}" width="200" alt="Logo">
            </div>
            <div class="header-text">
                <div class="name">{{ $personal['name'] ?? 'Név hiányzik' }}</div>
                <div class="title-dept">
                    {{ $teacher->position ?? '' }}
                    @if(isset($teacher->position) && isset($teacher->department)) | @endif
                    {{ $teacher->department ?? '' }}
                </div>
                <div class="header-info">
                    @if(isset($personal['neptun'])) <strong>{{$labelNeptun}}</strong> {{ $personal['neptun'] }} @endif
                    @if(isset($cv->teacher->user->email)) <span class="contact-divider">|</span> <strong>{{$labelEmail}}</strong> {{ $cv->teacher->user->email }} @endif
                    @if(isset($contact['phone'])) <span class="contact-divider">|</span></br> <strong>{{$labelTel}}</strong> {{ $contact['phone'] }} @endif
                    @if(isset($contact['office'])) <span class="contact-divider">|</span> <strong>{{$labelOffice}}</strong> {{ $contact['office'] }} @endif

                </div>
            </div>

            @if($profileImagePath)
                <div class="header-avatar">
                    <img src="{{ $profileImagePath}}" class="profile-img" alt="Profilkép">
                </div>
            @endif
        </div>

        <div class="content">
            @foreach($sections as $section)
                @php
                    $sectionId=(int)$section->id;
                    $isLongForm=(int)$cv->long_form===1;
                    // Hossz szűrés: 0 = rövid, 1 = hosszú
                    // Példaként: 3 (Publikációk), 4 (Kutatás), 10 (Konferenciák) csak hosszúban jelenik meg
                    $onlyLongSections = [ 4, 5, 9];
                    if (!$isLongForm && in_array($sectionId, $onlyLongSections)) {
                        continue;
                    }

                    // Nyelvváltás: magyar vs angol név az adatbázisból
                    $displayName = ($cv->language == 'en' && !empty($section->section_name_en))
                                    ? $section->section_name_en
                                    : $section->section_name;
                @endphp

                @if(isset($data[$sectionId]) && !in_array($sectionId, [1, 8]))
                    <div class="section-wrapper"> <div class="section-title">{{ $displayName }}</div>
                        <div class="section-body">
                            @php $content = $data[$sectionId]; @endphp

                            @if(is_array($content))
                                <ul>
                                    @foreach($content as $item)
                                        <li><span>{{ is_array($item) ? implode(' - ', $item) : $item }}</span></li>
                                    @endforeach
                                </ul>
                            @else
                                {{ $content }}
                            @endif
                        </div>
                    </div>
                @endif
            @endforeach
        </div>
    </div>
@endforeach

</body>
</html>
