import { Body, Controller, Get, Param, Patch, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UsuariosService } from './usuarios.service.js';
import { FileService } from '../file/file.service.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { SesionGuard } from '../auth/guards/sesion.guard.js';
import { UsuarioActual } from '../auth/decoradores/usuario-actual.decorator.js';
import type { UsuarioDocument } from './entities/usuario.entity.js';

// Rutas del perfil para cualquier usuario con sesión (no solo administradores)
@Controller('perfil')
@UseGuards(SesionGuard)
export class PerfilController {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly fileService: FileService,
  ) {}

// GET /perfil/anag: datos públicos de un usuario (y suma una visita)
  @Get(':username')
  ver(@Param('username') username: string, @UsuarioActual() usuario: UsuarioDocument) {
    return this.usuariosService.verPerfil(username, usuario);
  }

  // PATCH: modifica solo los campos que llegan
  @Patch()
  @UseInterceptors(
    FileInterceptor('fotoPerfil', {
      storage: memoryStorage(),
      limits: { fileSize: 4 * 1024 * 1024 },
    }),
  )
  async editar(
    @Body() datos: EditarPerfilDto,
    @UsuarioActual() usuario: UsuarioDocument,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      this.fileService.validarImagen(file);
      datos.fotoPerfil = await this.fileService.subirImagen(file, 'usuarios');
    }
    return this.usuariosService.editarPerfil(usuario._id.toString(), datos);
  }
}