<?php

namespace App\Http\Controllers;

use App\Http\Requests\ClienteRequest;
use App\Http\Resources\ClienteCollection;
use App\Http\Resources\ClienteResource;
use App\Http\Responses\ApiResponse;
use App\Models\Cliente;

class ClienteController extends Controller
{
    public function index()
    {
        $clientes = new ClienteCollection(Cliente::orderBy('nombre')->paginate(15));

        return ApiResponse::success('Listado de clientes', 200, $clientes);
    }

    public function store(ClienteRequest $request)
    {
        $cliente = Cliente::create($request->validated());

        return ApiResponse::success('Cliente creado correctamente', 201, new ClienteResource($cliente));
    }

    public function show(Cliente $cliente)
    {
        return ApiResponse::success('Información del cliente', 200, new ClienteResource($cliente));
    }

    public function update(ClienteRequest $request, Cliente $cliente)
    {
        $cliente->update($request->validated());

        return ApiResponse::success('Cliente actualizado correctamente', 200, new ClienteResource($cliente));
    }

    public function destroy(Cliente $cliente)
    {
        if ($cliente->pedidos()->exists()) {
            return ApiResponse::error('No se puede eliminar un cliente con pedidos registrados', 409);
        }
        $cliente->delete();

        return ApiResponse::success('Cliente eliminado correctamente', 200);
    }
}
