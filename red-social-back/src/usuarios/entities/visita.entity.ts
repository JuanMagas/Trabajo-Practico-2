import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

// Un registro cada vez que alguien entra al perfil de OTRO usuario (para las estadísticas)
@Schema({ timestamps: { createdAt: 'fecha', updatedAt: false }, collection: 'visitas' })
export class Visita {
  // De quién es el perfil visitado
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true, index: true })
  perfil: Types.ObjectId;

  // Quién lo visitó
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  visitante: Types.ObjectId;
}

export const VisitaSchema = SchemaFactory.createForClass(Visita);