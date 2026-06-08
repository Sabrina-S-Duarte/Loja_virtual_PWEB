import { Router, Request, Response } from 'express';
import { AppDataSource } from '../database/data-source';
import { IFavorite, FavoriteEntity } from '../database/entities/favorite.entity';
import { IProduct, ProductEntity } from '../database/entities/product.entity';
import { authMiddleware } from '../middleware/auth.middleware';
import { In } from 'typeorm';

const router = Router();

// GET /api/favoritos — Lista os favoritos do usuário logado
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const favRepo = AppDataSource.getRepository<IFavorite>(FavoriteEntity);
    const prodRepo = AppDataSource.getRepository<IProduct>(ProductEntity);

    const favorites = await favRepo.find({
      where: { userId: user.id } as any,
    });

    // Populando os produtos
    const productIds = favorites.map(f => f.productId);
    if (productIds.length === 0) {
      res.json([]);
      return;
    }

    // Busca os produtos correspondentes
    const products = await prodRepo.findBy({ id: In(productIds) });
    res.json(products);
  } catch (err) {
    console.error('Erro ao listar favoritos:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/favoritos — Adiciona um produto aos favoritos
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { productId } = req.body;

    if (!productId) {
      res.status(400).json({ error: 'productId é obrigatório' });
      return;
    }

    const favRepo = AppDataSource.getRepository<IFavorite>(FavoriteEntity);
    const existing = await favRepo.findOne({
      where: { userId: user.id, productId } as any,
    });

    if (existing) {
      res.status(400).json({ error: 'Produto já está nos favoritos' });
      return;
    }

    const newFav = favRepo.create({
      userId: user.id,
      productId: productId,
    });

    await favRepo.save(newFav);
    res.status(201).json(newFav);
  } catch (err) {
    console.error('Erro ao adicionar aos favoritos:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/favoritos/:productId — Remove um produto dos favoritos
router.delete('/:productId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const productId = Number(req.params['productId']);

    const favRepo = AppDataSource.getRepository<IFavorite>(FavoriteEntity);
    const result = await favRepo.delete({
      userId: user.id,
      productId: productId,
    } as any);

    if (result.affected === 0) {
      res.status(404).json({ error: 'Favorito não encontrado' });
      return;
    }

    res.json({ message: 'Removido dos favoritos' });
  } catch (err) {
    console.error('Erro ao remover dos favoritos:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
