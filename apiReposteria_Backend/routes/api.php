<?php

use App\Http\Controllers\AvisoController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\PedidosController;
use App\Http\Controllers\PostresController;
use Illuminate\Support\Facades\Route;

Route::apiResource('aviso', AvisoController::class);
Route::apiResource('cliente', ClienteController::class);
Route::apiResource('postre', PostresController::class);
Route::apiResource('pedido', PedidosController::class);
Route::post('pedido/{pedido}/entrega', [PedidosController::class, 'entrega']);