<?php

namespace Database\Seeders;

use App\Models\Pedidos;
use Illuminate\Database\Seeder;

class PedidosSeeder extends Seeder
{
    public function run(): void
    {
        $pedido = Pedidos::create(['cliente_id' => 1, 'fecha_pedido' => '2026-12-07', 'fecha_entrega' => '2026-12-12', 'estado' => 'pendiente', 'total' => 470]);
        $pedido->detalles()->create(['postre_id' => 1, 'cantidad' => 1, 'precio_unitario' => 320]);
        $pedido->detalles()->create(['postre_id' => 3, 'cantidad' => 6, 'precio_unitario' => 25]);

        $pedido = Pedidos::create(['cliente_id' => 2, 'fecha_pedido' => '2026-12-01', 'fecha_entrega' => '2026-12-03', 'estado' => 'entregado', 'total' => 280]);
        $pedido->detalles()->create(['postre_id' => 2, 'cantidad' => 1, 'precio_unitario' => 280]);
    }
}
