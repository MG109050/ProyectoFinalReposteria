<?php

namespace Database\Seeders;

use App\Models\Aviso;
use Illuminate\Database\Seeder;

class AvisoSeeder extends Seeder
{
    public function run(): void
    {
        Aviso::create(['titulo' => 'Promoción de cupcakes', 'texto' => 'Compra 6 cupcakes y llévate uno gratis.', 'fecha' => '2026-12-07']);
        Aviso::create(['titulo' => 'Pedidos navideños', 'texto' => 'Aparta tu pastel con tres días de anticipación.', 'fecha' => '2026-12-10']);
    }
}
