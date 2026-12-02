import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { PerfilPublico, Usuario } from '../modelos/usuario';

// Perfil propio y de otros usuarios (para cualquiera con sesión)
@Service()
export class PerfilApi {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/perfil`;

  // Datos públicos de otro usuario (el back registra la visita)
  obtener(username: string) {
    return this.http.get<PerfilPublico>(`${this.url}/${encodeURIComponent(username)}`);
  }

  editar(datos: FormData) {
    return this.http.patch<Usuario>(this.url, datos);
  }
}