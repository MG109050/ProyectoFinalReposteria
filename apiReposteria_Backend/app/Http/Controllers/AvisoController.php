<?php

namespace App\Http\Controllers;

use App\Http\Requests\AvisoRequest;
use App\Http\Resources\AvisoCollection;
use App\Http\Resources\AvisoResource;
use App\Http\Responses\ApiResponse;
use App\Models\Aviso;

class AvisoController extends Controller
{
    public function index()
    {
        $avisos = new AvisoCollection(Aviso::orderBy('fecha', 'desc')->paginate(15));

        return ApiResponse::success('Listado de avisos', 200, $avisos);
    }

    public function store(AvisoRequest $request)
    {
        $aviso = Aviso::create($request->validated());

        return ApiResponse::success('Aviso creado correctamente', 201, new AvisoResource($aviso));
    }

    public function show(Aviso $aviso)
    {
        return ApiResponse::success('Información del aviso', 200, new AvisoResource($aviso));
    }

    public function update(AvisoRequest $request, Aviso $aviso)
    {
        $aviso->update($request->validated());

        return ApiResponse::success('Aviso actualizado correctamente', 200, new AvisoResource($aviso));
    }

    public function destroy(Aviso $aviso)
    {
        $aviso->delete();

        return ApiResponse::success('Aviso eliminado correctamente', 200);
    }
}
