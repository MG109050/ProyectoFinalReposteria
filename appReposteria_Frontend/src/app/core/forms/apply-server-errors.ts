import { FormGroup } from '@angular/forms';
import { ValidationErrors } from '../api/api.models';

/**
 * Pone en cada campo el mensaje que mandó la API en un 422.
 * Devuelve los mensajes que no corresponden a ningún campo.
 */
export function applyServerErrors(form: FormGroup, fieldErrors: ValidationErrors): string[] {
  const sinControl: string[] = [];
  for (const [campo, mensajes] of Object.entries(fieldErrors)) {
    const control = form.get(campo);
    if (!control) {
      sinControl.push(...mensajes);
      continue;
    }
    control.setErrors({ server: mensajes.join(' ') });
    control.markAsTouched();
  }
  return sinControl;
}
