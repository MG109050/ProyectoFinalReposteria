<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PedidosRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $reglas = [
            'cliente_id' => 'required|integer|exists:clientes,id',
            'fecha_pedido' => 'required|date_format:Y-m-d',
            'fecha_entrega' => 'required|date_format:Y-m-d|after_or_equal:fecha_pedido',
        ];

        // Los postres solo se eligen al crear el pedido.
        if ($this->isMethod('POST')) {
            $reglas['postres'] = 'required|array|min:1';
            $reglas['postres.*.id'] = 'required|integer|distinct|exists:postres,id';
            $reglas['postres.*.cantidad'] = 'required|integer|min:1|max:1000';
        }

        return $reglas;
    }
}
