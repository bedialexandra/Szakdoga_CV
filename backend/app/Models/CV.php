<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CV extends Model
{

    use HasFactory;

    protected $table = 'cvs';

    protected $fillable = [
        'teacher_id',
        'template_id',
        'language',
        'long_form',
    ];



    /**
     * Kapcsolat a Teacher táblához
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'teacher_id');
    }

    /**
     * Kapcsolat a Template táblához
     */
    public function template(): BelongsTo
    {
        return $this->belongsTo(Template::class);
    }

    public function user(): BelongsTo
    {
        // Ha a cvs táblában a külső kulcs neve 'user_id', akkor így:
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Kapcsolat a CVContent táblához
     */
    public function contents(): HasMany
    {
        return $this->hasMany(CVContent::class, 'cv_id', 'id');
    }
}
