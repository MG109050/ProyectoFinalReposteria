<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Postres extends Model
{
    protected $table = 'postres';

    protected $fillable = ['codigo', 'nombre', 'categoria', 'precio', 'stock'];

    public function detalles()
    {
        return $this->hasMany(DetallesPedido::class, 'postre_id');
    }
}