<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Section extends Model
{

    protected $table = 'sections_type';

    use HasFactory;



    protected $fillable = [
        'section_name',
        'section_name_en',
        'type_description',
    ];

    /**
     * Kapcsolat a CV_Content táblához
     */
    public function contents(): HasMany
    {
        return $this->hasMany(CVContent::class);
    }
}
