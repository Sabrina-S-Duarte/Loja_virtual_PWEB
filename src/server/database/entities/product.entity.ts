import { EntitySchema } from 'typeorm';

export interface IProduct {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  imagemUrl: string;
  categoria: string;
  estoque: number;
  precoPromocional?: number;
  createdAt: Date;
}

export const ProductEntity = new EntitySchema<IProduct>({
  name: 'Product',
  tableName: 'products',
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
    descricao: {
      type: 'text',
      default: '',
    },
    preco: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    imagemUrl: {
      type: String,
      length: 500,
      default: '',
    },
    categoria: {
      type: String,
      length: 50,
      default: 'Outros',
    },
    estoque: {
      type: Number,
      default: 0,
    },
    precoPromocional: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      nullable: true,
    },
    createdAt: {
      type: Date,
      createDate: true,
    },
  },
});
