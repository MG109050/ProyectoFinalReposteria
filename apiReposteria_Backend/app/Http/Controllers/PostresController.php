<?php

namespace App\Http\Controllers;

use App\Http\Requests\PostresRequest;
use App\Http\Resources\PostresCollection;
use App\Http\Resources\PostresResource;
use App\Http\Responses\ApiResponse;
use App\Models\Postres;

class PostresController extends Controller
{
    public function index()
    {
        $postres = new PostresCollection(Postres::orderBy('codigo')->paginate(15));

        return ApiResponse::success('Listado de postres', 200, $postres);
    }

    public function store(PostresRequest $request)
    {
        $postre = Postres::create($request->validated());

        return ApiResponse::success('Postre creado correctamente', 201, new PostresResource($postre));
    }

    public function show(Postres $postre)
    {
        return ApiResponse::success('Información del postre', 200, new PostresResource($postre));
    }

    public function update(PostresRequest $request, Postres $postre)
    {
        $postre->update($request->validated());

        return ApiResponse::success('Postre actualizado correctamente', 200, new PostresResource($postre));
    }

    public function destroy(Postres $postre)
    {
        if ($postre->detalles()->exists()) {
            return ApiResponse::error('No se puede eliminar un postre con pedidos registrados', 409);
        }
        $postre->delete();

        return ApiResponse::success('Postre eliminado correctamente', 200);
    }
}
