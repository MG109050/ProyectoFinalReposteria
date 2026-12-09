import { Injectable, signal } from '@angular/core';

/** Categoría elegida. La comparten la pantalla de inicio y el catálogo. */
@Injectable({ providedIn: 'root' })
export class FiltroPostres {
  readonly categoria = signal('');
}
