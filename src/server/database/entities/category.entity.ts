import { EntitySchema } from 'typeorm';

export interface ICategory {
  id: number;
  nome: string;
}

export const CategoryEntity = new EntitySchema<ICategory>({
  name: 'Category',
  tableName: 'categories',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    nome: {
      type: String,
      length: 100,
      unique: true,
    },
  },
});
