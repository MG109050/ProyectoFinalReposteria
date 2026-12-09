<?php

namespace App\Http\Controllers;

use App\Http\Requests\PedidosRequest;
use App\Http\Resources\PedidosCollection;
use App\Http\Resources\PedidosResource;
use App\Http\Responses\ApiResponse;
use App\Models\Pedidos;
use App\Models\Postres;
use Illuminate\Support\Facades\DB;

class PedidosController extends Controller
{
    const RELACIONES = ['cliente', 'detalles.postre'];

    public function index()
    {
        $pedidos = Pedidos::with(self::RELACIONES)->orderBy('fecha_pedido', 'desc')->orderBy('id', 'desc')->paginate(15);

        return ApiResponse::success('Listado de pedidos', 200, new PedidosCollection($pedidos));
    }

    public function store(PedidosRequest $request)
    {
        $datos = $request->validated();

        // Si algo falla aquí adentro, no se guarda nada.
        $pedido = DB::transaction(function () use ($datos) {
            $cantidades = collect($datos['postres'])->pluck('cantidad', 'id');

            // Bloquea los postres para que dos pedidos no vendan la misma pieza.
            $postres = Postres::whereIn('id', $cantidades->keys())->orderBy('id')->lockForUpdate()->get();

            if ($postres->contains(fn ($postre) => $postre->stock < $cantidades[$postre->id])) {
                return null;
            }

            $pedido = Pedidos::create([
                'cliente_id' => $datos['cliente_id'],
                'fecha_pedido' => $datos['fecha_pedido'],
                'fecha_entrega' => $datos['fecha_entrega'],
                'total' => $postres->sum(fn ($postre) => $postre->precio * $cantidades[$postre->id]),
            ]);

            foreach ($postres as $postre) {
                $pedido->detalles()->create([
                    'postre_id' => $postre->id,
                    'cantidad' => $cantidades[$postre->id],
                    'precio_unitario' => $postre->precio,
                ]);
                $postre->decrement('stock', $cantidades[$postre->id]);
            }

            return $pedido;
        });

        if ($pedido === null) {
            return ApiResponse::error('No hay suficiente stock de uno o más postres', 422);
        }

        return ApiResponse::success('Pedido registrado correctamente', 201, new PedidosResource($pedido->refresh()->load(self::RELACIONES)));
    }

    public function show(Pedidos $pedido)
    {
        return ApiResponse::success('Información del pedido', 200, new PedidosResource($pedido->load(self::RELACIONES)));
    }

    public function update(PedidosRequest $request, Pedidos $pedido)
    {
        $pedido->update($request->validated());

        return ApiResponse::success('Pedido actualizado correctamente', 200, new PedidosResource($pedido->load(self::RELACIONES)));
    }

    public function destroy(Pedidos $pedido)
    {
        DB::transaction(function () use ($pedido) {
            // Si no se había entregado, las piezas regresan al stock.
            if ($pedido->estado === 'pendiente') {
                foreach ($pedido->detalles as $detalle) {
                    Postres::where('id', $detalle->postre_id)->increment('stock', $detalle->cantidad);
                }
            }
            $pedido->delete();
        });

        return ApiResponse::success('Pedido eliminado correctamente', 200);
    }

    public function entrega(Pedidos $pedido)
    {
        if ($pedido->estado === 'entregado') {
            return ApiResponse::error('Este pedido ya fue entregado', 409);
        }
        $pedido->update(['estado' => 'entregado']);

        return ApiResponse::success('Pedido entregado correctamente', 200, new PedidosResource($pedido->load(self::RELACIONES)));
    }
}
