<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ClienteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $regla = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'telefono' => [...explode('|', $regla), 'string', 'max:20', Rule::unique('clientes', 'telefono')->ignore($this->route('cliente'))],
            'nombre' => $regla.'|string|min:3|max:150',
            'direccion' => $regla.'|string|min:3|max:200',
        ];
    }
}
