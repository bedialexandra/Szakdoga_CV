<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Template extends Model
{

    use HasFactory;

    protected $table = 'templates'; // Ez a táblád neve
    protected $fillable = ['template_name', 'template_view', 'description', 'preview_image'];

    /**
     * Kapcsolat a CV táblához (Egy sablon több önéletrajzhoz is tartozhat)
     */
    public function cvs(): HasMany
    {
        return $this->hasMany(CV::class);
    }
}
