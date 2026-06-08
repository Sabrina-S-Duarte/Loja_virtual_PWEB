import { EntitySchema } from 'typeorm';

export interface IFavorite {
  id: number;
  userId: number;
  productId: number;
  createdAt: Date;
  user?: any;
  product?: any;
}

export const FavoriteEntity = new EntitySchema<IFavorite>({
  name: 'Favorite',
  tableName: 'favorites',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    userId: {
      type: Number,
    },
    productId: {
      type: Number,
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
      joinColumn: { name: 'userId' },
      onDelete: 'CASCADE',
    },
    product: {
      type: 'many-to-one',
      target: 'Product',
      joinColumn: { name: 'productId' },
      onDelete: 'CASCADE',
    },
  },
});
