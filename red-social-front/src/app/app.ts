import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, NavigationError, Router, RouterOutlet } from '@angular/router';
import { filter, take } from 'rxjs';
import { Spinner } from './componentes/spinner/spinner';

// Tiempo mínimo que se ve la pantalla de carga, para que no sea solo un parpadeo
const MINIMO_CARGA = 800;

@Component({
  imports: [RouterOutlet, Spinner],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private router = inject(Router);

  // true mientras se abre la web: hasta que termina la primera navegación,
  // que incluye la validación del token en el sesionGuard
  iniciando = signal(true);

  constructor() {
    const inicio = Date.now();
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd || evento instanceof NavigationError),
        take(1),
      )
      .subscribe(() => {
        const restante = MINIMO_CARGA - (Date.now() - inicio);
        setTimeout(() => this.iniciando.set(false), Math.max(restante, 0));
      });
  }
}