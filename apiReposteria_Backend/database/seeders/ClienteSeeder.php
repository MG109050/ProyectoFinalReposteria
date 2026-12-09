<?php

namespace Database\Seeders;

use App\Models\Cliente;
use Illuminate\Database\Seeder;

class ClienteSeeder extends Seeder
{
    public function run(): void
    {
        Cliente::create(['telefono' => '9710000001', 'nombre' => 'Ana Martínez', 'direccion' => 'Calle Uno 10, Centro']);
        Cliente::create(['telefono' => '9710000002', 'nombre' => 'Luis Hernández', 'direccion' => 'Calle Dos 25, Centro']);
        Cliente::create(['telefono' => '9710000003', 'nombre' => 'Carla Núñez', 'direccion' => 'Avenida Tres 8, Centro']);
    }
}
