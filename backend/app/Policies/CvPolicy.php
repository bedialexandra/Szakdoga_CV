<?php

namespace App\Policies;

use App\Models\CV;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class CvPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        if ($user->isAdmin()) {
            return true; // Ha Admin, azonnal engedélyezi
        }
        return null; // Folytatja a specifikus ellenőrzéseket
    }

    public function manage(User $user, CV $cv): bool
    {
        // Csak akkor engedélyezett, ha a bejelentkezett felhasználó Teacher ID-je
        // megegyezik a CV-hez tartozó Teacher ID-vel.
        return $user->teacher->id === $cv->teacher_id;
    }
}
