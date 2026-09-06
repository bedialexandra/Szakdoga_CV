<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Emlékeztető email</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .btn {
            display: inline-block;
            padding: 10px 20px;
            background-color: #A1C038;
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin-top: 15px;
        }
    </style>
</head>
<body>
    <h2>Kedves {{ $cv->teacher->user->name ?? 'Felhasználó' }}!</h2>

    <p>Észrevettük, hogy a(z) <strong>"{{ $cv->id ?? 'Önéletrajz' }}"</strong> ID-val rendelkező önéletrajzodat már több mint egy éve nem frissítetted.</p>

    <p>Kérjük, nézd át az adataidat, és ha szükséges, végezd el a frissítéseket, hogy az önéletrajzod naprakész maradjon!</p>

    <p>
        <a href="{{ $url }}" class="btn">Bejelentkezés</a>
    </p>

    <p>Ha a gomb nem működik, másold be az alábbi linket a böngésződbe:<br>
    <a href="{{ $url }}">{{ $url }}</a></p>

    <br>
    <p>Üdvözlettel,<br>Rendszeradminisztráció</p>
</body>
</html>
