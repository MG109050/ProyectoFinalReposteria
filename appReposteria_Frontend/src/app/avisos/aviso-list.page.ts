import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Pagination } from '../core/api/api.models';
import { Aviso } from '../core/models/aviso';
import { AvisoService } from '../core/services/aviso.service';

@Component({
  selector: 'app-aviso-list',
  templateUrl: 'aviso-list.page.html',
  imports: [
    RouterLink,
    IonButton,
    IonButtons,
    IonContent,
    IonFab,
    IonFabButton,
    IonFooter,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class AvisoListPage {
  private readonly avisos = inject(AvisoService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly items = signal<Aviso[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  private pagina = 1;

  // Se ejecuta cada vez que se muestra la pantalla.
  ionViewWillEnter() {
    this.cargar(this.pagina);
  }

  cargar(pagina: number) {
    this.cargando.set(true);
    this.error.set(null);
    this.avisos.list(pagina).subscribe({
      next: (page) => {
        this.pagina = page.pagination.current_page;
        this.items.set(page.items);
        this.pagination.set(page.pagination);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  anterior() {
    this.cargar(this.pagina - 1);
  }

  siguiente() {
    this.cargar(this.pagina + 1);
  }

  async confirmarBorrado(aviso: Aviso, evento: Event) {
    // El botón está dentro de la tarjeta: evita que también abra la edición.
    evento.preventDefault();
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Eliminar aviso',
      message: `¿Eliminar "${aviso.titulo}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(aviso) },
      ],
    });
    await alerta.present();
  }

  private borrar(aviso: Aviso) {
    this.avisos.remove(aviso.id).subscribe({
      next: () => {
        this.mostrarToast('Aviso eliminado', 'success');
        const quedan = this.items().length > 1 || this.pagina === 1;
        this.cargar(quedan ? this.pagina : this.pagina - 1);
      },
      error: (e: ApiError) => this.mostrarToast(e.message, 'danger'),
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toasts.create({ message, color, duration: 3500, position: 'top' });
    await toast.present();
  }
}
