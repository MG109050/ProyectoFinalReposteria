<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cliente extends Model
{
    protected $fillable = ['telefono', 'nombre', 'direccion'];

    public function pedidos()
    {
        return $this->hasMany(Pedidos::class, 'cliente_id');
    }
}