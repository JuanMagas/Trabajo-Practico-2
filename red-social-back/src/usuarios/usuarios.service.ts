import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, mongo } from 'mongoose';
import { PasswordHasher } from '@nestjs/authentication';
import { Usuario, UsuarioDocument } from './entities/usuario.entity.js';
import { RegistroDto } from '../auth/dto/registro.dto.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { Visita } from './entities/visita.entity.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name) private readonly usuarioModel: Model<Usuario>,
    @InjectModel(Visita.name) private readonly visitaModel: Model<Visita>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  // RegistroDto o CrearUsuarioDto (que además trae el perfil)
  async crear(datos: RegistroDto & { perfil?: string }) {
    await this.verificarDisponibles(datos.email, datos.username);

    const passwordHasheada = await this.passwordHasher.hash(datos.password);

    try {
      return await this.usuarioModel.create({ ...datos, password: passwordHasheada });
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === 11000) {
        throw new ConflictException('El correo o el nombre de usuario ya están en uso');
      }
      throw error;
    }
  }

  async verificarDisponibles(email: string, username: string) {
    if (await this.existe('email', email)) {
      throw new ConflictException('El correo ya está registrado');
    }
    if (await this.existe('username', username)) {
      throw new ConflictException('El nombre de usuario ya está en uso');
    }
  }

  async existe(campo: 'email' | 'username', valor: string) {
    const usuario = await this.usuarioModel.findOne({ [campo]: valor.toLowerCase().trim() }).exec();
    return usuario !== null;
  }

  async buscarPorIdentificador(identificador: string) {
    const valor = identificador.toLowerCase().trim();
    const campo = valor.includes('@') ? 'email' : 'username';
    return this.usuarioModel.findOne({ [campo]: valor }).exec();
  }

  async buscarPorId(id: string) {
    return this.usuarioModel.findById(id).exec();
  }

  // Todos, los más nuevos primero (el toJSON ya saca la contraseña)
  async listar() {
    return this.usuarioModel.find().sort({ createdAt: -1 }).exec();
  }

  async cambiarActivo(id: string, activo: boolean) {
    const resultado = await this.usuarioModel.updateOne({ _id: id }, { activo }).exec();
    if (resultado.matchedCount === 0) {
      throw new NotFoundException('El usuario no existe');
    }
  }

  // Devuelve el usuario ya actualizado
  async editarPerfil(id: string, datos: EditarPerfilDto) {
    const usuario = await this.usuarioModel
      .findByIdAndUpdate(id, datos, { new: true, runValidators: true })
      .exec();
    if (!usuario) {
      throw new NotFoundException('El usuario no existe');
    }
    return usuario;
  }

  // Perfil público de otro usuario: sin correo ni estado de la cuenta.
  // Si quien mira no es el dueño del perfil, se registra la visita.
  async verPerfil(username: string, visitante: UsuarioDocument) {
    const usuario = await this.usuarioModel
      .findOne({ username: username.toLowerCase(), activo: true })
      .select('nombre apellido username fotoPerfil descripcion fechaNacimiento perfil createdAt')
      .exec();
    if (!usuario) {
      throw new NotFoundException('Este usuario no existe');
    }
    if (!usuario._id.equals(visitante._id)) {
      await this.visitaModel.create({ perfil: usuario._id, visitante: visitante._id });
    }
    return usuario;
  }
}