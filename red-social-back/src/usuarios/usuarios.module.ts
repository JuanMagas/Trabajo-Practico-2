import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsuariosService } from './usuarios.service.js';
import { UsuariosController } from './usuarios.controller.js';
import { Usuario, UsuarioSchema } from './entities/usuario.entity.js';
import { FileModule } from '../file/file.module.js';
import { PerfilController } from './perfil.controller.js';
import { Visita, VisitaSchema } from './entities/visita.entity.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema },{ name: Visita.name, schema: VisitaSchema }]), FileModule],
  controllers: [UsuariosController, PerfilController],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {}