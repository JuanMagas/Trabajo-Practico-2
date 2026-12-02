import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NuevaPublicacion } from '../../componentes/nueva-publicacion/nueva-publicacion';
import { Spinner } from '../../componentes/spinner/spinner';
import { TarjetaPublicacion } from '../../componentes/tarjeta-publicacion/tarjeta-publicacion';
import { OrdenPublicaciones, Publicacion } from '../../modelos/publicacion';
import { PublicacionesApi } from '../../servicios/publicaciones';
import { Sesion } from '../../servicios/sesion';
import { mensajeDeError } from '../../utilidades/errores';
import { InicialesPipe } from '../../pipes/iniciales.pipe';
import { ScrollInfinitoDirective } from '../../directivas/scroll-infinito.directive';

const POR_TANDA = 10;

@Component({
  imports: [RouterLink, NuevaPublicacion, Spinner, TarjetaPublicacion, InicialesPipe, ScrollInfinitoDirective],
  selector: 'app-publicaciones',
  styleUrl: './publicaciones.css',
  templateUrl: './publicaciones.html',
})
export class Publicaciones implements OnInit {
  private api = inject(PublicacionesApi);
  usuario = inject(Sesion).usuario;

  publicaciones = signal<Publicacion[]>([]);
  total = signal(0);
  orden = signal<OrdenPublicaciones>('fecha');
  cargando = signal(true);
  cargandoMas = signal(false);
  error = signal<string | null>(null);
  errorMas = signal<string | null>(null);

  // Quedan publicaciones por traer
  hayMas = computed(() => this.publicaciones().length < this.total());

  ngOnInit() {
    this.cargar();
  }

  // Primera tanda: reemplaza la lista (al entrar, al cambiar el orden o al publicar)
  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.errorMas.set(null);
    this.api.listar({ orden: this.orden(), offset: 0, limit: POR_TANDA }).subscribe({
      next: ({ publicaciones, total }) => {
        this.publicaciones.set(publicaciones);
        this.total.set(total);
        this.cargando.set(false);
      },
      error: (error) => {
        this.error.set(mensajeDeError(error));
        this.cargando.set(false);
      },
    });
  }

  // Siguiente tanda: la dispara la directiva cuando el final de la lista entra en pantalla
  cargarMas() {
    if (this.cargando() || this.cargandoMas() || !this.hayMas()) {
      return;
    }
    this.cargandoMas.set(true);
    this.errorMas.set(null);
    this.api.listar({ orden: this.orden(), offset: this.publicaciones().length, limit: POR_TANDA }).subscribe({
      next: ({ publicaciones, total }) => {
        // Se agregan al final, sin repetir alguna que ya esté (por si alguien publicó mientras tanto)
        this.publicaciones.update((actuales) => {
          const ids = new Set(actuales.map((p) => p._id));
          return [...actuales, ...publicaciones.filter((p) => !ids.has(p._id))];
        });
        this.total.set(total);
        this.cargandoMas.set(false);
      },
      error: (error) => {
        this.errorMas.set(mensajeDeError(error));
        this.cargandoMas.set(false);
      },
    });
  }

  cambiarOrden(orden: OrdenPublicaciones) {
    if (orden === this.orden()) {
      return;
    }
    this.orden.set(orden);
    this.cargar();
  }

  // Una publicación nueva aparece primero solo en el orden por fecha
  alPublicar() {
    this.orden.set('fecha');
    this.cargar();
  }

  // Se saca de la lista sin recargar, así no se pierde la posición del scroll
  alEliminar(id: string) {
    this.publicaciones.update((actuales) => actuales.filter((p) => p._id !== id));
    this.total.update((t) => t - 1);
  }
}