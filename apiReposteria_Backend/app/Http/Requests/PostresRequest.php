<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PostresRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $regla = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'codigo' => [...explode('|', $regla), 'string', 'max:30', Rule::unique('postres', 'codigo')->ignore($this->route('postre'))],
            'nombre' => $regla.'|string|min:3|max:150',
            'categoria' => $regla.'|string|min:3|max:80',
            'precio' => $regla.'|numeric|min:1|max:99999',
            'stock' => $regla.'|integer|min:0|max:100000',
        ];
    }
}
