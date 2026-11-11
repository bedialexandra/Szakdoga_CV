<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <style>
        @page { margin: 0; }
        body { font-family: 'DejaVu Sans', sans-serif; margin: 0; padding: 0; color: #333; font-size: 15px; }

        /* Minden CV külön, izolált egység */
        .cv-container {
            page-break-after: always;
            position: relative;
            width: 100%;
            min-height: 100%;
            display: block;
            background-color: white;
        }
        .cv-container:last-child { page-break-after: never; }

        /* Fix Sidebar */
        .sidebar {
            position: absolute; left: 0; top: 0; bottom: 0;
            width: 200px; background-color: #f8faf4;
            padding: 30px 20px; border-right: 2px solid #A1C038;
            /*float: left;
            width: 200px;
            background-color: #f8faf4;
            padding: 30px 20px;
            border-right: 2px solid #A1C038;*/
        }

        /* Fő tartalom eltolva */
        .main-content { margin-left: 260px; padding: 40px 40px 40px 0; }

        /*Profilkép*/
        .header-avatar {
            /*display: table-cell;*/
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

        .name-box { margin-bottom: 30px; }
        .name { font-size: 28px; font-weight: bold; color: #4b5e1a; margin-bottom: 5px; }
        .neptun { font-size: 12px; color: #A1C038; font-weight: bold; margin-bottom: 20px; }

        .side-section-title {
            font-size: 12px; font-weight: bold; color: #A1C038;
            border-bottom: 1px solid #A1C038; margin-top: 25px; margin-bottom: 10px;
            text-transform: uppercase;
        }
        .side-item { margin-bottom: 8px; line-height: 1.4; word-wrap: break-word; }
        .side-item strong { display: block; color: #555; font-size: 10px; }

        .main-section-title {
            font-size: 20px; font-weight: bold; color: #4b5e1a;
            margin-top: 25px; margin-bottom: 10px;
            display: block; width: 100%; border-bottom: 2px solid #f1f8e4;
        }
        .main-item { margin-bottom: 15px; }

        ul { padding-left: 15px; margin-top: 5px; }
        li { margin-bottom: 5px; }
        a { word-break: break-all; }
    </style>
</head>
<body>

@foreach($cvs as $cv)
    <div class="cv-container">
        @php
            $data = $allData[$cv->id] ?? [];
            $personal = $data[1] ?? null;
            $contact = $data[8] ?? null;
            $languages = $data[6] ?? null;
            $teacher = $cv->teacher;

            // Nyelvi címkék
            $isEn = ($cv->language == 'en');
            $labelTel = $isEn ? 'Phone:' : 'Tel:';
            $labelOffice = $isEn ? 'Office:' : 'Iroda:';
            $labelEmail = 'Email:';

             //Profilkép útvonala
            $profileImagePath = null;
            if ($teacher && !empty($teacher->profile_image_path)) {
                $fullPath = storage_path('app/public/' . $teacher->profile_image_path);
                if (file_exists($fullPath)) {
                    $profileImagePath = $fullPath;
                }
            }
        @endphp

        <div class="sidebar">
            @if($profileImagePath)
                <div class="header-avatar">
                    <img src="{{ $profileImagePath}}" class="profile-img" alt="Profilkép">
                </div>
            @endif
            <div class="neptun">NEPTUN: {{ $personal['neptun'] ?? '-' }}</div>

            <div class="side-section-title">{{ $isEn ? 'Contact' : 'Elérhetőség' }}</div>
            <div class="side-item"><strong>{{ $labelEmail }}</strong> {{ $cv->teacher->user->email ?? '-' }}</div>
            <div class="side-item"><strong>{{ $labelTel }}</strong> {{ $contact['phone'] ?? '-' }}</div>
            <div class="side-item"><strong>{{ $labelOffice }}</strong> {{ $contact['office'] ?? '-' }}</div>

            @if(!empty($languages))
                <div class="side-section-title">{{ $isEn ? 'Languages' : 'Nyelvek' }}</div>
                @foreach((array)$languages as $lang)
                    <div class="side-item">• {{ is_array($lang) ? implode(' ', $lang) : $lang }}</div>
                @endforeach
            @endif
        </div>

        <div class="main-content">
            <div class="name-box">
                <div class="name">{{ $personal['name'] ?? 'Név hiányzik' }}</div>
            </div>

            @foreach($sections as $section)
                @php
                    $sId = (int)$section->id;
                    // Hossz szűrés (adatbázisod alapján: 4=Publikációk, 5=Kutatás)
                    $onlyLongSections = [4, 5];
                    if ($cv->long_form == 0 && in_array($sId, $onlyLongSections)) continue;

                    // Sidebarban már szereplő elemek kihagyása (1=Személyes, 8=Elérhetőség, 6=Nyelvek)
                    if (in_array($sId, [1, 8, 6])) continue;

                    $displayName = ($isEn && !empty($section->section_name_en))
                                    ? $section->section_name_en
                                    : $section->section_name;

                    $content = $data[$sId] ?? null;
                @endphp

                @if(!empty($content))
                    <div class="main-section-title">{{ $displayName }}</div>
                    <div class="main-item">
                        @if(is_array($content))
                            <ul>
                                @foreach($content as $item)
                                    <li>
                                        @if(is_string($item) && filter_var($item, FILTER_VALIDATE_URL))
                                            <a href="{{ $item }}" style="color: #1e40af; text-decoration: underline;">{{ $item }}</a>
                                        @else
                                            <span>{{ is_array($item) ? implode(' - ', $item) : $item }}</span>
                                        @endif
                                    </li>
                                @endforeach
                            </ul>
                        @else
                            @if(is_string($item) && filter_var($content, FILTER_VALIDATE_URL))
                                <a href="{{ $content }}" style="color: #1e40af; text-decoration: underline;">{{ $content }}</a>
                            @else
                                {{ $content }}
                            @endif
                        @endif
                    </div>
                @endif
            @endforeach
        </div>
    </div>
@endforeach

</body>
</html>
