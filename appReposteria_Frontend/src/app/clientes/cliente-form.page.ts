import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { textoRequerido } from '../core/forms/validators';
import { ClientePayload } from '../core/models/cliente';
import { ClienteService } from '../core/services/cliente.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Sirve para /clientes/nuevo (sin id) y /clientes/:id/editar (con id). */
@Component({
  selector: 'app-cliente-form',
  templateUrl: 'cliente-form.page.html',
  imports: [
    ReactiveFormsModule,
    FieldErrorComponent,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class ClienteFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly clientes = inject(ClienteService);
  private readonly router = inject(Router);
  private readonly nav = inject(NavController);
  private readonly toasts = inject(ToastController);

  /** El :id de la dirección. */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  // Las mismas reglas que ClienteRequest en la API.
  readonly form = this.fb.group({
    telefono: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.maxLength(20)]),
    nombre: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]),
    direccion: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(200)]),
  });

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    this.cargando.set(true);
    this.clientes.get(Number(id)).subscribe({
      next: ({ telefono, nombre, direccion }) => {
        this.form.setValue({ telefono, nombre, direccion });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload: ClientePayload = {
      telefono: v.telefono.trim(),
      nombre: v.nombre.trim(),
      direccion: v.direccion.trim(),
    };
    const id = this.id();
    const peticion = id === undefined ? this.clientes.create(payload) : this.clientes.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        const message = id === undefined ? 'Cliente creado' : 'Cliente actualizado';
        const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'top' });
        await toast.present();
        await this.nav.navigateBack('/clientes');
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
      this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/clientes' }, replaceUrl: true });
    } else if (e.fieldErrors) {
      this.errorGeneral.set(applyServerErrors(this.form, e.fieldErrors).join(' ') || null);
    } else {
      this.errorGeneral.set(e.message);
    }
  }
}
