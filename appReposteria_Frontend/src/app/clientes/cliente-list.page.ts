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
import { Cliente } from '../core/models/cliente';
import { ClienteService } from '../core/services/cliente.service';

@Component({
  selector: 'app-cliente-list',
  templateUrl: 'cliente-list.page.html',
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
export class ClienteListPage {
  private readonly clientes = inject(ClienteService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly items = signal<Cliente[]>([]);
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
    this.clientes.list(pagina).subscribe({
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

  async confirmarBorrado(cliente: Cliente, evento: Event) {
    // El botón está dentro de la tarjeta: evita que también abra la edición.
    evento.preventDefault();
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Eliminar cliente',
      message: `¿Eliminar "${cliente.nombre}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(cliente) },
      ],
    });
    await alerta.present();
  }

  private borrar(cliente: Cliente) {
    this.clientes.remove(cliente.id).subscribe({
      next: () => {
        this.mostrarToast('Cliente eliminado', 'success');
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
