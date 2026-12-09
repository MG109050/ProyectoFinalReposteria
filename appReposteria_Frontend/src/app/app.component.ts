import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  checkmarkDone,
  homeOutline,
  iceCreamOutline,
  megaphoneOutline,
  peopleOutline,
  receiptOutline,
  trash,
} from 'ionicons/icons';
import { filter, map } from 'rxjs';
import { OPCIONES_MENU } from './shared/menu';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonMenu,
    IonMenuToggle,
    IonRouterOutlet,
    IonTitle,
    IonToolbar,
  ],
})
export class AppComponent {
  private readonly nav = inject(NavController);
  private readonly router = inject(Router);
  readonly opciones = OPCIONES_MENU;

  /** Dirección actual, para marcar la sección activa. */
  private readonly direccion = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: '/home' },
  );

  constructor() {
    // Iconos que usan todas las pantallas.
    addIcons({ add, checkmarkDone, homeOutline, iceCreamOutline, megaphoneOutline, peopleOutline, receiptOutline, trash });
  }

  esActiva(url: string): boolean {
    return this.direccion().startsWith(url);
  }

  /** Cambia de sección desde la barra inferior. */
  ir(url: string) {
    this.nav.navigateRoot(url, { animated: false });
  }
}
