import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { Postres } from '../core/models/postres';
import { PostresService } from '../core/services/postres.service';
import { FiltroPostres } from '../shared/filtro-postres';
import { PostreFotoComponent } from '../shared/postre-foto/postre-foto.component';

/** "Café" y "cafe" se buscan igual. */
function sinAcentos(texto: string): string {
  return texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

@Component({
  selector: 'app-postres-list',
  templateUrl: 'postres-list.page.html',
  imports: [
    DecimalPipe,
    RouterLink,
    PostreFotoComponent,
    IonButton,
    IonButtons,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonMenuButton,
    IonSearchbar,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class PostresListPage {
  private readonly postres = inject(PostresService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly items = signal<Postres[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  readonly busqueda = signal('');
  readonly categoria = inject(FiltroPostres).categoria;
  readonly categorias = computed(() => [...new Set(this.items().map((p) => p.categoria))]);

  /** Postres que coinciden con la búsqueda y la categoría elegida. */
  readonly filtrados = computed(() => {
    const texto = sinAcentos(this.busqueda());
    const categoria = this.categoria();
    return this.items().filter(
      (p) => (!categoria || p.categoria === categoria) && sinAcentos(`${p.nombre} ${p.codigo} ${p.categoria}`).includes(texto),
    );
  });

  // Se ejecuta cada vez que se muestra la pantalla.
  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    todasLasPaginas((p) => this.postres.list(p)).subscribe({
      next: (postres) => {
        this.items.set(postres);
        // Si la categoría elegida ya no existe, se muestran todas.
        if (!this.categorias().includes(this.categoria())) this.categoria.set('');
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  async confirmarBorrado(postre: Postres) {
    const alerta = await this.alertas.create({
      header: 'Eliminar postre',
      message: `¿Eliminar "${postre.nombre}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(postre) },
      ],
    });
    await alerta.present();
  }

  private borrar(postre: Postres) {
    this.postres.remove(postre.id).subscribe({
      next: () => {
        this.mostrarToast('Postre eliminado', 'success');
        this.cargar();
      },
      error: (e: ApiError) => this.mostrarToast(e.message, 'danger'),
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toasts.create({ message, color, duration: 3500, position: 'top' });
    await toast.present();
  }
}
