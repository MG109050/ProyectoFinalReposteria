import { DecimalPipe } from '@angular/common';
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
import { Pedidos } from '../core/models/pedidos';
import { PedidosService } from '../core/services/pedidos.service';
import { PostreFotoComponent } from '../shared/postre-foto/postre-foto.component';

@Component({
  selector: 'app-pedidos-list',
  templateUrl: 'pedidos-list.page.html',
  imports: [
    DecimalPipe,
    RouterLink,
    PostreFotoComponent,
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
export class PedidosListPage {
  private readonly pedidos = inject(PedidosService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly items = signal<Pedidos[]>([]);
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
    this.pedidos.list(pagina).subscribe({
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

  /** Ejemplo: "1 Pastel de chocolate, 6 Cupcake de vainilla" */
  resumen(pedido: Pedidos): string {
    return (pedido.detalles ?? []).map((d) => `${d.cantidad} ${d.postre?.nombre ?? ''}`).join(', ');
  }

  async confirmarEntrega(pedido: Pedidos, evento: Event) {
    evento.preventDefault();
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Entregar pedido',
      message: `¿Marcar como entregado el pedido #${pedido.id}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Entregar', handler: () => this.entregar(pedido) },
      ],
    });
    await alerta.present();
  }

  private entregar(pedido: Pedidos) {
    this.pedidos.entregar(pedido.id).subscribe({
      next: () => {
        this.mostrarToast('Pedido entregado', 'success');
        this.cargar(this.pagina);
      },
      error: (e: ApiError) => this.mostrarToast(e.message, 'danger'),
    });
  }

  async confirmarBorrado(pedido: Pedidos, evento: Event) {
    // El botón está dentro de la tarjeta: evita que también abra la edición.
    evento.preventDefault();
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Eliminar pedido',
      message: `¿Eliminar el pedido #${pedido.id} de ${pedido.cliente?.nombre}? Si está pendiente, los postres regresan al stock.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(pedido) },
      ],
    });
    await alerta.present();
  }

  private borrar(pedido: Pedidos) {
    this.pedidos.remove(pedido.id).subscribe({
      next: () => {
        this.mostrarToast('Pedido eliminado', 'success');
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
