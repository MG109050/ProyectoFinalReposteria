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
import { PostresPayload } from '../core/models/postres';
import { PostresService } from '../core/services/postres.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Sirve para /postres/nuevo (sin id) y /postres/:id/editar (con id). */
@Component({
  selector: 'app-postres-form',
  templateUrl: 'postres-form.page.html',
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
export class PostresFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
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

  // Las mismas reglas que PostresRequest en la API.
  readonly form = this.fb.group({
    codigo: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.maxLength(30)]),
    nombre: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]),
    categoria: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(80)]),
    precio: this.fb.control<number | null>(null, [Validators.required, Validators.min(1), Validators.max(99999)]),
    stock: this.fb.control<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100000), Validators.pattern(/^\d+$/)]),
  });

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    this.cargando.set(true);
    this.postres.get(Number(id)).subscribe({
      next: ({ codigo, nombre, categoria, precio, stock }) => {
        this.form.setValue({ codigo, nombre, categoria, precio, stock });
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
    const payload: PostresPayload = {
      codigo: v.codigo.trim(),
      nombre: v.nombre.trim(),
      categoria: v.categoria.trim(),
      precio: Number(v.precio),
      stock: Number(v.stock),
    };
    const id = this.id();
    const peticion = id === undefined ? this.postres.create(payload) : this.postres.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        const message = id === undefined ? 'Postre creado' : 'Postre actualizado';
        const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'top' });
        await toast.present();
        await this.nav.navigateBack('/postres');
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
      this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/postres' }, replaceUrl: true });
    } else if (e.fieldErrors) {
      this.errorGeneral.set(applyServerErrors(this.form, e.fieldErrors).join(' ') || null);
    } else {
      this.errorGeneral.set(e.message);
    }
  }
}
