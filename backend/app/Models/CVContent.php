<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class CVContent extends Model
{

    use HasFactory;

    protected $table = 'cv_contents';

    protected $fillable = [
        'cv_id',
        'section_id',
        'content_text',
        'sort_order',
    ];



    /**
     * Kapcsolat a CV táblához
     */
    public function cv(): BelongsTo
    {
        return $this->belongsTo(CV::class, 'cv_id');
    }

    /**
     * Kapcsolat a Section táblához
     */
    public function section(): BelongsTo
    {
        return $this->belongsTo(Section::class);
    }
}
