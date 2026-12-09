<?php

return [
    'after_or_equal' => 'El campo :attribute debe ser igual o posterior a :date.',
    'array' => 'El campo :attribute debe ser una lista.',
    'date_format' => 'El campo :attribute no tiene un formato de fecha válido.',
    'distinct' => 'El campo :attribute está repetido.',
    'exists' => 'El valor seleccionado en :attribute no existe.',
    'integer' => 'El campo :attribute debe ser un número entero.',
    'max' => [
        'array' => 'El campo :attribute no debe tener más de :max elementos.',
        'numeric' => 'El campo :attribute no debe ser mayor a :max.',
        'string' => 'El campo :attribute no debe tener más de :max caracteres.',
    ],
    'min' => [
        'array' => 'El campo :attribute debe tener al menos :min elemento.',
        'numeric' => 'El campo :attribute debe ser al menos :min.',
        'string' => 'El campo :attribute debe tener al menos :min caracteres.',
    ],
    'numeric' => 'El campo :attribute debe ser un número.',
    'required' => 'El campo :attribute es obligatorio.',
    'string' => 'El campo :attribute debe ser texto.',
    'unique' => 'El valor de :attribute ya está registrado.',

    'attributes' => [
        'titulo' => 'título',
        'telefono' => 'teléfono',
        'direccion' => 'dirección',
        'codigo' => 'código',
        'categoria' => 'categoría',
        'cliente_id' => 'cliente',
        'fecha_pedido' => 'fecha del pedido',
        'fecha_entrega' => 'fecha de entrega',
        'postres.*.id' => 'postre',
        'postres.*.cantidad' => 'cantidad',
    ],
];
