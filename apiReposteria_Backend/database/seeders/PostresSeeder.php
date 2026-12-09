<?php

namespace Database\Seeders;

use App\Models\Postres;
use Illuminate\Database\Seeder;

class PostresSeeder extends Seeder
{
    public function run(): void
    {
        Postres::create(['codigo' => 'PO-001', 'nombre' => 'Pastel de chocolate', 'categoria' => 'Pasteles', 'precio' => 320, 'stock' => 5]);
        Postres::create(['codigo' => 'PO-002', 'nombre' => 'Cheesecake de fresa', 'categoria' => 'Pasteles', 'precio' => 280, 'stock' => 4]);
        Postres::create(['codigo' => 'PO-003', 'nombre' => 'Cupcake de vainilla', 'categoria' => 'Cupcakes', 'precio' => 25, 'stock' => 30]);
        Postres::create(['codigo' => 'PO-004', 'nombre' => 'Galleta con chispas', 'categoria' => 'Galletas', 'precio' => 15, 'stock' => 50]);
        Postres::create(['codigo' => 'PO-005', 'nombre' => 'Flan napolitano', 'categoria' => 'Flanes', 'precio' => 35, 'stock' => 0]);
    }
}
