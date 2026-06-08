import { EntitySchema } from 'typeorm';

export interface IUser {
  id: number;
  nome: string;
  email: string;
  senha: string;
  role: 'user' | 'admin';
  createdAt: Date;
}

export const UserEntity = new EntitySchema<IUser>({
  name: 'User',
  tableName: 'users',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    nome: {
      type: String,
      length: 255,
    },
    email: {
      type: String,
      length: 255,
      unique: true,
    },
    senha: {
      type: String,
      length: 255,
    },
    role: {
      type: String,
      length: 20,
      default: 'user',
    },
    createdAt: {
      type: Date,
      createDate: true,
    },
  },
});
