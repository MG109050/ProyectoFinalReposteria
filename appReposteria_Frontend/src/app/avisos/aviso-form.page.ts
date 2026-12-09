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
import { fechaIso, hoyIso, textoRequerido } from '../core/forms/validators';
import { AvisoPayload } from '../core/models/aviso';
import { AvisoService } from '../core/services/aviso.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Sirve para /avisos/nuevo (sin id) y /avisos/:id/editar (con id). */
@Component({
  selector: 'app-aviso-form',
  templateUrl: 'aviso-form.page.html',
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
export class AvisoFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly avisos = inject(AvisoService);
  private readonly router = inject(Router);
  private readonly nav = inject(NavController);
  private readonly toasts = inject(ToastController);

  /** El :id de la dirección. */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  // Las mismas reglas que AvisoRequest en la API.
  readonly form = this.fb.group({
    titulo: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]),
    texto: this.fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3)]),
    fecha: this.fb.nonNullable.control(hoyIso(), [Validators.required, fechaIso]),
  });

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    this.cargando.set(true);
    this.avisos.get(Number(id)).subscribe({
      next: ({ titulo, texto, fecha }) => {
        this.form.setValue({ titulo, texto, fecha });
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
    const payload: AvisoPayload = {
      titulo: v.titulo.trim(),
      texto: v.texto.trim(),
      fecha: v.fecha,
    };
    const id = this.id();
    const peticion = id === undefined ? this.avisos.create(payload) : this.avisos.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        const message = id === undefined ? 'Aviso creado' : 'Aviso actualizado';
        const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'top' });
        await toast.present();
        await this.nav.navigateBack('/avisos');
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
      this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/avisos' }, replaceUrl: true });
    } else if (e.fieldErrors) {
      this.errorGeneral.set(applyServerErrors(this.form, e.fieldErrors).join(' ') || null);
    } else {
      this.errorGeneral.set(e.message);
    }
  }
}
