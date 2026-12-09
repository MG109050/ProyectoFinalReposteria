import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { forkJoin } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { Aviso } from '../core/models/aviso';
import { Pedidos } from '../core/models/pedidos';
import { Postres } from '../core/models/postres';
import { AvisoService } from '../core/services/aviso.service';
import { PedidosService } from '../core/services/pedidos.service';
import { PostresService } from '../core/services/postres.service';
import { FiltroPostres } from '../shared/filtro-postres';
import { PostreFotoComponent } from '../shared/postre-foto/postre-foto.component';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  imports: [
    DecimalPipe,
    RouterLink,
    PostreFotoComponent,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonMenuButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class HomePage {
  private readonly postresApi = inject(PostresService);
  private readonly avisosApi = inject(AvisoService);
  private readonly pedidosApi = inject(PedidosService);
  private readonly filtro = inject(FiltroPostres);
  private readonly nav = inject(NavController);

  readonly postres = signal<Postres[]>([]);
  readonly avisos = signal<Aviso[]>([]);
  readonly pedidos = signal<Pedidos[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  /** Un postre de ejemplo por cada categoría. */
  readonly categorias = computed(() => {
    const vistas = new Map<string, Postres>();
    for (const postre of this.postres()) {
      if (!vistas.has(postre.categoria)) vistas.set(postre.categoria, postre);
    }
    return [...vistas.values()];
  });
  readonly disponibles = computed(() => this.postres().filter((p) => p.stock > 0).slice(0, 4));
    readonly pendientes = computed(() => this.pedidos().filter((p) => p.estado === 'pendiente').length);
  readonly vendido = computed(() =>
    this.pedidos().filter((p) => p.estado === 'entregado').reduce((suma, p) => suma + p.total, 0),
  );

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    forkJoin({
      postres: todasLasPaginas((p) => this.postresApi.list(p)),
      avisos: this.avisosApi.list(),
      pedidos: todasLasPaginas((p) => this.pedidosApi.list(p)),
    }).subscribe({
      next: ({ postres, avisos, pedidos }) => {
        this.postres.set(postres);
        this.avisos.set(avisos.items);
        this.pedidos.set(pedidos);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  verCategoria(categoria: string) {
    this.filtro.categoria.set(categoria);
    this.nav.navigateRoot('/postres', { animated: false });
  }
}
