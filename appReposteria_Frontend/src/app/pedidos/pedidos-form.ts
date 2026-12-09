import { FormBuilder, Validators } from '@angular/forms';
import { fechaIso, fechaNoAnterior, hoyIso } from '../core/forms/validators';

/** Un renglón del pedido: qué postre y cuántas piezas. */
export function crearRenglon(fb: FormBuilder) {
  return fb.group({
    id: fb.control<number | null>(null, Validators.required),
    cantidad: fb.control<number | null>(1, [
      Validators.required,
      Validators.min(1),
      Validators.max(1000),
      Validators.pattern(/^\d+$/),
    ]),
  });
}

/** Formulario del pedido. Empieza con un renglón y se pueden agregar más. */
export function crearFormPedido(fb: FormBuilder) {
  const form = fb.group({
    cliente_id: fb.control<number | null>(null, Validators.required),
    fecha_pedido: fb.nonNullable.control(hoyIso(), [Validators.required, fechaIso]),
    fecha_entrega: fb.nonNullable.control(hoyIso(1), [Validators.required, fechaIso, fechaNoAnterior('fecha_pedido')]),
    postres: fb.array([crearRenglon(fb)]),
  });
  // Si cambia la fecha del pedido, se vuelve a revisar la de entrega.
  form.controls.fecha_pedido.valueChanges.subscribe(() => form.controls.fecha_entrega.updateValueAndValidity());
  return form;
}
