<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Teacher extends Model
{

    use HasFactory;

    protected $fillable = [
        'user_id',
        'position',
        'department',
        'profile_image_path',
    ];

    /**
     * Kapcsolat a User táblához
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Kapcsolat az Önéletrajz táblához (Egy oktatónak lehet több önéletrajza is)
     */
    public function cvs(): HasMany
    {

        return $this->hasMany(CV::class);
    }
}
