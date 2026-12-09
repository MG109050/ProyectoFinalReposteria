import { Component, computed, input, linkedSignal, signal } from '@angular/core';

const EXTENSIONES = ['jpg', 'png', 'jpeg', 'webp'];
const DIBUJOS = ['cheesecake', 'cupcake', 'galleta', 'flan', 'brownie', 'dona'];

/**
 * Imagen de un postre. Busca una foto en assets/postres con el código del postre
 * (por ejemplo PO-001.jpg). Si no existe, muestra un dibujo según su nombre.
 */
@Component({
  selector: 'app-postre-foto',
  template: `
    <img class="dibujo" [src]="dibujo()" alt="" />
    @if (foto(); as ruta) {
      <img class="foto" [class.lista]="lista() === ruta" [src]="ruta" [alt]="nombre()" (load)="lista.set(ruta)" (error)="siguiente()" />
    }
  `,
})
export class PostreFotoComponent {
  readonly codigo = input('');
  readonly nombre = input('');
  readonly categoria = input('');

  readonly lista = signal('');

  /** Extensión que se está probando. Vuelve a empezar si cambia el código. */
  private readonly intento = linkedSignal({ source: this.codigo, computation: () => 0 });

  readonly foto = computed(() => {
    const extension = EXTENSIONES[this.intento()];
    return this.codigo() && extension ? `assets/postres/${encodeURIComponent(this.codigo())}.${extension}` : null;
  });

  readonly dibujo = computed(() => {
    const texto = `${this.nombre()} ${this.categoria()}`.toLowerCase();
    return `assets/ilustraciones/${DIBUJOS.find((d) => texto.includes(d)) ?? 'pastel'}.svg`;
  });

  siguiente() {
    this.intento.update((n) => n + 1);
  }
}
