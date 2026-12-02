import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ListaComentarios } from '../../componentes/lista-comentarios/lista-comentarios';
import { Spinner } from '../../componentes/spinner/spinner';
import { TarjetaPublicacion } from '../../componentes/tarjeta-publicacion/tarjeta-publicacion';
import { Publicacion } from '../../modelos/publicacion';
import { PerfilPublico } from '../../modelos/usuario';
import { EdadPipe } from '../../pipes/edad.pipe';
import { InicialesPipe } from '../../pipes/iniciales.pipe';
import { PerfilApi } from '../../servicios/perfil';
import { PublicacionesApi } from '../../servicios/publicaciones';
import { Sesion } from '../../servicios/sesion';
import { mensajeDeError } from '../../utilidades/errores';

@Component({
  imports: [DatePipe, RouterLink, ListaComentarios, Spinner, TarjetaPublicacion, EdadPipe, InicialesPipe],
  selector: 'app-perfil-usuario',
  // Mismo diseño que Mi perfil: se reutilizan sus estilos
  styleUrl: '../mi-perfil/mi-perfil.css',
  templateUrl: './perfil-usuario.html',
})
export class PerfilUsuario implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private sesion = inject(Sesion);
  private perfilApi = inject(PerfilApi);
  private publicacionesApi = inject(PublicacionesApi);

  usuario = signal<PerfilPublico | null>(null);
  cargando = signal(true);
  error = signal<string | null>(null);

  publicaciones = signal<Publicacion[]>([]);
  total = signal(0);
  cargandoPublicaciones = signal(true);

  ngOnInit() {
    // paramMap (y no snapshot): si estando en /perfil/ana se abre /perfil/bruno,
    // Angular reutiliza este mismo componente y solo cambia el parámetro
    this.route.paramMap.subscribe((parametros) => {
      const username = parametros.get('username') ?? '';
      if (username.toLowerCase() === this.sesion.usuario()?.username) {
        // Su propio perfil: se muestra Mi perfil (y no se cuenta como visita)
        this.router.navigateByUrl('/mi-perfil', { replaceUrl: true });
        return;
      }
      this.cargarPerfil(username);
    });
  }

  private cargarPerfil(username: string) {
    this.cargando.set(true);
    this.error.set(null);
    this.perfilApi.obtener(username).subscribe({
      next: (usuario) => {
        this.usuario.set(usuario);
        this.cargando.set(false);
        this.cargarPublicaciones();
      },
      error: (error) => {
        this.error.set(error.status === 404 ? 'Este usuario no existe o su cuenta está deshabilitada.' : mensajeDeError(error));
        this.cargando.set(false);
      },
    });
  }

  // Sus últimas 3 publicaciones (se vuelve a llamar si el admin borra una)
  cargarPublicaciones() {
    const usuario = this.usuario();
    if (!usuario) {
      return;
    }
    this.cargandoPublicaciones.set(true);
    this.publicacionesApi.listar({ orden: 'fecha', offset: 0, limit: 3, usuario: usuario._id }).subscribe({
      next: ({ publicaciones, total }) => {
        this.publicaciones.set(publicaciones);
        this.total.set(total);
        this.cargandoPublicaciones.set(false);
      },
      error: () => this.cargandoPublicaciones.set(false),
    });
  }
}