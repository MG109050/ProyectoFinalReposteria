<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AvisoSeeder::class,
            ClienteSeeder::class,
            PostresSeeder::class,
            PedidosSeeder::class,
        ]);
    }
}
