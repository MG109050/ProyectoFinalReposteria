<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DetallesPedido extends Model
{
    protected $table = 'detalles_pedidos';

    protected $fillable = ['pedido_id', 'postre_id', 'cantidad', 'precio_unitario'];

    public function pedido()
    {
        return $this->belongsTo(Pedidos::class, 'pedido_id');
    }

    public function postre()
    {
        return $this->belongsTo(Postres::class, 'postre_id');
    }
}