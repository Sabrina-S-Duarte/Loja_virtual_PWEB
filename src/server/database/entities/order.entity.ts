import { EntitySchema } from 'typeorm';

export interface IOrderItem {
  productId: number;
  nome: string;
  quantidade: number;
  precoUnitario: number;
}

export interface IOrder {
  id: number;
  userId: number;
  items: string;
  total: number;
  status: 'pendente' | 'confirmado' | 'enviado';
  createdAt: Date;
  user?: import('./user.entity').IUser;
}

export const OrderEntity = new EntitySchema<IOrder>({
  name: 'Order',
  tableName: 'orders',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    userId: {
      type: Number,
    },
    items: {
      type: 'text',
    },
    total: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    status: {
      type: String,
      length: 20,
      default: 'pendente',
    },
    createdAt: {
      type: Date,
      createDate: true,
    },
  },
  relations: {
    user: {
      type: 'many-to-one',
      target: 'User',
      joinColumn: {
        name: 'userId',
      },
      onDelete: 'CASCADE',
    },
  },
});
