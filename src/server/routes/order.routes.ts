import { Router, Request, Response } from 'express';
import { AppDataSource } from '../database/data-source';
import { IOrder, OrderEntity } from '../database/entities/order.entity';
import { IProduct, ProductEntity } from '../database/entities/product.entity';
import { IUser, UserEntity } from '../database/entities/user.entity';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// POST /api/pedidos — Emite um pedido (usuário logado)
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { items, total } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'O pedido deve conter pelo menos um item' });
      return;
    }

    await AppDataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository<IOrder>(OrderEntity);
      const productRepo = manager.getRepository<IProduct>(ProductEntity);

      // Verify and deduct stock
      for (const item of items) {
        const product = await productRepo.findOne({ where: { id: item.productId } as any });
        if (!product) {
          throw new Error(`Produto ${item.nome || item.productId} não encontrado.`);
        }
        if (product.estoque < item.quantidade) {
          throw new Error(`Estoque insuficiente para o produto ${product.nome}. Disponível: ${product.estoque}`);
        }
        product.estoque -= item.quantidade;
        await productRepo.save(product);
      }

      const order = await orderRepo.save({
        userId: user.id,
        items: JSON.stringify(items),
        total: parseFloat(total),
        status: 'confirmado' as const,
      });

      res.status(201).json({
        ...order,
        items: JSON.parse(order.items),
      });
    });
  } catch (err: any) {
    console.error('Erro ao criar pedido:', err);
    res.status(400).json({ error: err.message || 'Erro interno do servidor' });
  }
});

// GET /api/pedidos — Lista pedidos do usuário logado
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const orderRepo = AppDataSource.getRepository<IOrder>(OrderEntity);
    const orders = await orderRepo.find({
      where: { userId: user.id } as any,
      order: { createdAt: 'DESC' },
    });

    res.json(orders.map((o) => ({ ...o, items: JSON.parse(o.items) })));
  } catch (err) {
    console.error('Erro ao listar pedidos:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/pedidos/todos — Lista TODOS os pedidos (somente admin)
router.get('/todos', authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
  try {
    const orderRepo = AppDataSource.getRepository<IOrder>(OrderEntity);
    const userRepo = AppDataSource.getRepository<IUser>(UserEntity);
    
    const orders = await orderRepo.find({ order: { createdAt: 'DESC' } });
    const users = await userRepo.find();
    
    const userMap = new Map(users.map(u => [u.id, u.nome]));

    res.json(orders.map((o) => ({
      ...o,
      items: JSON.parse(o.items),
      userName: userMap.get(o.userId) || 'Usuário Deletado'
    })));
  } catch (err) {
    console.error('Erro ao listar todos os pedidos:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
