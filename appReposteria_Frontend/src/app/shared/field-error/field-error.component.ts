import { Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';

/** Muestra el primer error de un campo cuando el usuario ya lo tocó. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (mensaje(); as texto) {
      <span class="app-field-error">{{ texto }}</span>
    }
  `,
})
export class FieldErrorComponent {
  readonly control = input.required<AbstractControl>();

  private readonly cambios = toSignal(
    toObservable(this.control).pipe(switchMap((c) => c.events.pipe(startWith(null)))),
    { equal: () => false },
  );

  readonly mensaje = computed(() => {
    this.cambios();
    const control = this.control();
    if (!control.errors || !(control.touched || control.dirty)) {
      return null;
    }
    const e = control.errors;
    if (e['server']) return e['server'] as string;
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['minlength']) return `Escribe al menos ${e['minlength'].requiredLength} caracteres.`;
    if (e['maxlength']) return `Escribe máximo ${e['maxlength'].requiredLength} caracteres.`;
    if (e['min']) return `El valor mínimo es ${e['min'].min}.`;
    if (e['max']) return `El valor máximo es ${e['max'].max}.`;
    if (e['pattern']) return 'Escribe un número entero.';
    if (e['fechaIso']) return 'Escribe una fecha válida.';
    if (e['fechaAnterior']) return 'La entrega no puede ser anterior al pedido.';
    return 'El valor no es válido.';
  });
}
