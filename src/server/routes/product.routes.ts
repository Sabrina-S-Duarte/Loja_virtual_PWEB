import { Router, Request, Response } from 'express';
import { AppDataSource } from '../database/data-source';
import { IProduct, ProductEntity } from '../database/entities/product.entity';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// GET /api/produtos — Lista todos (público)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const productRepo = AppDataSource.getRepository<IProduct>(ProductEntity);
    const products = await productRepo.find({ order: { createdAt: 'DESC' } });
    res.json(products);
  } catch (err) {
    console.error('Erro ao listar produtos:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/produtos/:id — Detalhe (público)
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const productRepo = AppDataSource.getRepository<IProduct>(ProductEntity);
    const product = await productRepo.findOne({
      where: { id: parseInt(req.params['id'] as string, 10) } as any,
    });

    if (!product) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }

    res.json(product);
  } catch (err) {
    console.error('Erro ao buscar produto:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/produtos — Cria (somente admin)
router.post('/', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { nome, descricao, preco, imagemUrl, estoque, categoria, precoPromocional } = req.body;

    if (!nome || preco === undefined) {
      res.status(400).json({ error: 'Nome e preço são obrigatórios' });
      return;
    }

    const productRepo = AppDataSource.getRepository<IProduct>(ProductEntity);
    const product = await productRepo.save({
      nome,
      descricao: descricao || '',
      preco: parseFloat(preco),
      imagemUrl: imagemUrl || '',
      estoque: parseInt(estoque || '0', 10),
      categoria: categoria || 'Outros',
      precoPromocional: precoPromocional ? parseFloat(precoPromocional) : undefined,
    });

    res.status(201).json(product);
  } catch (err) {
    console.error('Erro ao criar produto:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/produtos/:id — Edita (somente admin)
router.put('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const productRepo = AppDataSource.getRepository<IProduct>(ProductEntity);
    const product = await productRepo.findOne({
      where: { id: parseInt(req.params['id'] as string, 10) } as any,
    });

    if (!product) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }

    const { nome, descricao, preco, imagemUrl, estoque, categoria, precoPromocional } = req.body;

    if (nome !== undefined) product.nome = nome;
    if (descricao !== undefined) product.descricao = descricao;
    if (preco !== undefined) product.preco = parseFloat(preco);
    if (imagemUrl !== undefined) product.imagemUrl = imagemUrl;
    if (estoque !== undefined) product.estoque = parseInt(estoque, 10);
    if (categoria !== undefined) product.categoria = categoria;
    if (precoPromocional !== undefined) {
      product.precoPromocional = precoPromocional === null ? undefined : parseFloat(precoPromocional);
    }

    await productRepo.save(product);
    res.json(product);
  } catch (err) {
    console.error('Erro ao editar produto:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/produtos/:id — Remove (somente admin)
router.delete('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const productRepo = AppDataSource.getRepository<IProduct>(ProductEntity);
    const result = await productRepo.delete(parseInt(req.params['id'] as string, 10));

    if (result.affected === 0) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }

    res.json({ message: 'Produto removido com sucesso' });
  } catch (err) {
    console.error('Erro ao remover produto:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
