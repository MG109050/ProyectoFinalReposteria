import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { forkJoin } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Cliente } from '../core/models/cliente';
import { PedidosUpdatePayload } from '../core/models/pedidos';
import { Postres } from '../core/models/postres';
import { ClienteService } from '../core/services/cliente.service';
import { PedidosService } from '../core/services/pedidos.service';
import { PostresService } from '../core/services/postres.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormPedido, crearRenglon } from './pedidos-form';

/** Sirve para /pedidos/nuevo (sin id) y /pedidos/:id/editar (con id). */
@Component({
  selector: 'app-pedidos-form',
  templateUrl: 'pedidos-form.page.html',
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    FieldErrorComponent,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class PedidosFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly pedidos = inject(PedidosService);
  private readonly clientes = inject(ClienteService);
  private readonly postres = inject(PostresService);
  private readonly router = inject(Router);
  private readonly nav = inject(NavController);
  private readonly toasts = inject(ToastController);

  /** El :id de la dirección. */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  /** Opciones de los selectores. */
  readonly clientesOpciones = signal<Cliente[]>([]);
  readonly postresOpciones = signal<Postres[]>([]);

  readonly form = crearFormPedido(this.fb);
  private readonly cambios = toSignal(this.form.valueChanges);

  /** Total que ve el usuario. El definitivo lo calcula la API. */
  readonly total = computed(() => {
    this.cambios();
    const opciones = this.postresOpciones();
    return this.form.getRawValue().postres.reduce((suma, renglon) => {
      const precio = opciones.find((p) => p.id === renglon.id)?.precio ?? 0;
      return suma + precio * Number(renglon.cantidad ?? 0);
    }, 0);
  });

  ngOnInit() {
    this.cargando.set(true);
    const id = this.id();
    const clientes$ = todasLasPaginas((p) => this.clientes.list(p));

    if (id === undefined) {
      forkJoin({ clientes: clientes$, postres: todasLasPaginas((p) => this.postres.list(p)) }).subscribe({
        next: ({ clientes, postres }) => {
          this.clientesOpciones.set(clientes);
          // Solo se pueden vender postres con piezas disponibles.
          this.postresOpciones.set(postres.filter((p) => p.stock > 0));
          this.cargando.set(false);
        },
        error: (e: ApiError) => this.alFallar(e),
      });
      return;
    }

    // Al editar no se cambian los postres, solo el cliente y las fechas.
    this.form.controls.postres.disable();
    forkJoin({ clientes: clientes$, pedido: this.pedidos.get(Number(id)) }).subscribe({
      next: ({ clientes, pedido }) => {
        this.clientesOpciones.set(clientes);
        this.form.patchValue({
          cliente_id: pedido.cliente_id,
          fecha_pedido: pedido.fecha_pedido,
          fecha_entrega: pedido.fecha_entrega,
        });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  agregarPostre() {
    this.form.controls.postres.push(crearRenglon(this.fb));
  }

  quitarPostre(indice: number) {
    this.form.controls.postres.removeAt(indice);
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const datos: PedidosUpdatePayload = {
      cliente_id: Number(v.cliente_id),
      fecha_pedido: v.fecha_pedido,
      fecha_entrega: v.fecha_entrega,
    };
    const postres = v.postres.map((r) => ({ id: Number(r.id), cantidad: Number(r.cantidad) }));
    const id = this.id();

    if (id === undefined && new Set(postres.map((p) => p.id)).size < postres.length) {
      this.errorGeneral.set('Hay un postre repetido. Déjalo en un solo renglón y aumenta la cantidad.');
      return;
    }

    const peticion =
      id === undefined ? this.pedidos.create({ ...datos, postres }) : this.pedidos.update(Number(id), datos);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        const message = id === undefined ? 'Pedido registrado' : 'Pedido actualizado';
        const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'top' });
        await toast.present();
        await this.nav.navigateBack('/pedidos');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/pedidos' }, replaceUrl: true });
    } else if (e.fieldErrors) {
      this.errorGeneral.set(applyServerErrors(this.form, e.fieldErrors).join(' ') || null);
    } else {
      // Por ejemplo: "No hay suficiente stock de uno o más postres".
      this.errorGeneral.set(e.message);
    }
  }
}
