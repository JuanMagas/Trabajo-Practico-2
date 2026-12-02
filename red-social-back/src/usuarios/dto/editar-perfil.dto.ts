import { PartialType, PickType } from '@nestjs/mapped-types';
import { RegistroDto } from '../../auth/dto/registro.dto.js';

// Del registro se toman solo los campos editables, y todos pasan a ser opcionales:
// se valida únicamente lo que llega, con las mismas reglas que al registrarse
export class EditarPerfilDto extends PartialType(
  PickType(RegistroDto, ['nombre', 'apellido', 'fechaNacimiento', 'descripcion'] as const),
) {
  fotoPerfil?: string;
}