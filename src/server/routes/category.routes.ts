import { Router } from 'express';
import { AppDataSource } from '../database/data-source';
import { CategoryEntity } from '../database/entities/category.entity';
import { ProductEntity, IProduct } from '../database/entities/product.entity';

const router = Router();

// Listar categorias
router.get('/', async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(CategoryEntity);
    const categories = await repo.find({ order: { nome: 'ASC' } });
    res.json(categories);
  } catch (err) {
    console.error('Erro ao buscar categorias:', err);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

// Criar categoria
router.post('/', async (req, res) => {
  try {
    const { nome } = req.body;
    if (!nome) {
      res.status(400).json({ error: 'Nome é obrigatório' });
      return;
    }

    const repo = AppDataSource.getRepository(CategoryEntity);
    const existing = await repo.findOne({ where: { nome } });
    if (existing) {
      res.status(400).json({ error: 'Categoria já existe' });
      return;
    }

    const newCategory = repo.create({ nome });
    await repo.save(newCategory);
    res.status(201).json(newCategory);
  } catch (err) {
    console.error('Erro ao criar categoria:', err);
    res.status(500).json({ error: 'Erro ao criar categoria' });
  }
});

// Deletar categoria
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const repo = AppDataSource.getRepository(CategoryEntity);
    const category = await repo.findOne({ where: { id: Number(id) } });
    
    if (!category) {
      res.status(404).json({ error: 'Categoria não encontrada' });
      return;
    }

    await repo.remove(category);
    res.json({ message: 'Categoria removida com sucesso' });
  } catch (err) {
    console.error('Erro ao deletar categoria:', err);
    res.status(500).json({ error: 'Erro ao deletar categoria' });
  }
});

// Editar categoria
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome } = req.body;
    
    if (!nome) {
      res.status(400).json({ error: 'Nome é obrigatório' });
      return;
    }

    const repo = AppDataSource.getRepository(CategoryEntity);
    const category = await repo.findOne({ where: { id: Number(id) } });
    
    if (!category) {
      res.status(404).json({ error: 'Categoria não encontrada' });
      return;
    }

    const existing = await repo.findOne({ where: { nome } });
    if (existing && existing.id !== category.id) {
      res.status(400).json({ error: 'Categoria com esse nome já existe' });
      return;
    }

    const oldName = category.nome;
    category.nome = nome;
    await repo.save(category);

    // Update products that have this category
    const productRepo = AppDataSource.getRepository<IProduct>(ProductEntity);
    await productRepo.update(
      { categoria: oldName } as any,
      { categoria: nome } as any
    );

    res.json(category);
  } catch (err) {
    console.error('Erro ao editar categoria:', err);
    res.status(500).json({ error: 'Erro ao editar categoria' });
  }
});

export default router;
