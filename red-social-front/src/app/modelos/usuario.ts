export interface Usuario {
  _id: string;
  nombre: string;
  apellido: string;
  email: string;
  username: string;
  fechaNacimiento: string;
  descripcion: string;
  fotoPerfil: string;
  perfil: 'usuario' | 'administrador';
  activo: boolean;
  createdAt: string;
}

export interface RespuestaAuth {
  usuario: Usuario;
  token: string;
}

// Lo que se ve del perfil de otro usuario (sin correo ni estado de la cuenta)
export type PerfilPublico = Omit<Usuario, 'email' | 'activo'>;