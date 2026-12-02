import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Modal } from '../../componentes/modal/modal';
import { InicialesPipe } from '../../pipes/iniciales.pipe';
import { AutoAlturaDirective } from '../../directivas/auto-altura.directive';
import { PerfilApi } from '../../servicios/perfil';
import { Sesion } from '../../servicios/sesion';
import { mensajeDeError } from '../../utilidades/errores';
import { fechaPasadaValidator } from '../../validadores/usuario.validadores';

const TAMANIO_MAXIMO_FOTO = 4 * 1024 * 1024; // 4 MB

@Component({
  imports: [ReactiveFormsModule, RouterLink, Modal, InicialesPipe, AutoAlturaDirective],
  selector: 'app-editar-perfil',
  styleUrl: './editar-perfil.css',
  templateUrl: './editar-perfil.html',
})
export class EditarPerfil {
  private api = inject(PerfilApi);
  private sesion = inject(Sesion);
  private router = inject(Router);

  usuario = this.sesion.usuario;

  // Arranca con los datos actuales del usuario
  formulario = new FormGroup({
    nombre: new FormControl(this.usuario()?.nombre ?? '', [Validators.required, Validators.maxLength(50)]),
    apellido: new FormControl(this.usuario()?.apellido ?? '', [Validators.required, Validators.maxLength(50)]),
    // El input date necesita "AAAA-MM-DD": se cortan los primeros 10 caracteres de la fecha ISO
    fechaNacimiento: new FormControl(this.usuario()?.fechaNacimiento?.slice(0, 10) ?? '', [
      Validators.required,
      fechaPasadaValidator(),
    ]),
    descripcion: new FormControl(this.usuario()?.descripcion ?? '', [Validators.maxLength(200)]),
  });

  foto = signal<File | null>(null);
  previsualizacion = signal<string | null>(null);
  errorFoto = signal<string | null>(null);

  guardando = signal(false);
  guardado = signal(false);
  errorEnvio = signal<string | null>(null);

  error(campo: keyof typeof this.formulario.controls): string | null {
    const control = this.formulario.controls[campo];
    if (!control.touched || !control.errors) {
      return null;
    }
    const e = control.errors;
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['maxlength']) return `No puede superar los ${e['maxlength'].requiredLength} caracteres.`;
    if (e['fechaFutura']) return 'La fecha no puede ser futura.';
    return 'El valor no es válido.';
  }

  elegirFoto(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0] ?? null;
    this.errorFoto.set(null);
    if (!archivo) {
      return;
    }
    if (!archivo.type.startsWith('image/')) {
      this.errorFoto.set('El archivo tiene que ser una imagen.');
      input.value = '';
      return;
    }
    if (archivo.size > TAMANIO_MAXIMO_FOTO) {
      this.errorFoto.set('La imagen no puede pesar más de 4 MB.');
      input.value = '';
      return;
    }
    const anterior = this.previsualizacion();
    if (anterior) {
      URL.revokeObjectURL(anterior);
    }
    this.foto.set(archivo);
    this.previsualizacion.set(URL.createObjectURL(archivo));
  }

  guardar() {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const datos = new FormData();
    for (const [campo, valor] of Object.entries(this.formulario.getRawValue())) {
      datos.append(campo, valor ?? '');
    }
    const foto = this.foto();
    if (foto) {
      datos.append('fotoPerfil', foto);
    }

    this.guardando.set(true);
    this.api.editar(datos).subscribe({
      next: (usuario) => {
        // Se actualiza la sesión: la barra y Mi perfil muestran los datos nuevos al instante
        this.sesion.guardarUsuario(usuario);
        this.guardando.set(false);
        this.guardado.set(true);
      },
      error: (error) => {
        this.guardando.set(false);
        this.errorEnvio.set(mensajeDeError(error));
      },
    });
  }

  volverAlPerfil() {
    this.router.navigateByUrl('/mi-perfil');
  }
}