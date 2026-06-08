import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../database/data-source';
import { IUser, UserEntity } from '../database/entities/user.entity';
import { IOrder, OrderEntity } from '../database/entities/order.entity';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const JWT_SECRET = process.env['JWT_SECRET'] || 'gato-no-cartucho-secret-2024';

// POST /api/auth/cadastro
router.post('/cadastro', async (req: Request, res: Response) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
      return;
    }

    const userRepo = AppDataSource.getRepository<IUser>(UserEntity);

    // Verifica se o email já está cadastrado
    const existingUser = await userRepo.findOne({ where: { email } as any });
    if (existingUser) {
      res.status(409).json({ error: 'Este email já está cadastrado' });
      return;
    }

    const hashedPassword = await bcrypt.hash(senha, 10);

    const user = await userRepo.save({
      nome,
      email,
      senha: hashedPassword,
      role: 'user',
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: user.id, nome: user.nome, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Erro no cadastro:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      res.status(400).json({ error: 'Email e senha são obrigatórios' });
      return;
    }

    const userRepo = AppDataSource.getRepository<IUser>(UserEntity);

    const user = await userRepo.findOne({ where: { email } as any });
    if (!user) {
      res.status(401).json({ error: 'Email ou senha incorretos' });
      return;
    }

    const validPassword = await bcrypt.compare(senha, user.senha);
    if (!validPassword) {
      res.status(401).json({ error: 'Email ou senha incorretos' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, nome: user.nome, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Erro no login:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  try {
    const authUser = (req as any).user;
    const userRepo = AppDataSource.getRepository<IUser>(UserEntity);

    const user = await userRepo.findOne({ where: { id: authUser.id } as any });
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    res.json({ id: user.id, nome: user.nome, email: user.email, role: user.role });
  } catch (err) {
    console.error('Erro ao buscar usuário:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT /api/auth/me
router.put('/me', authMiddleware, async (req: Request, res: Response) => {
  try {
    const authUser = (req as any).user;
    const { nome, email, senha } = req.body;
    const userRepo = AppDataSource.getRepository<IUser>(UserEntity);

    const user = await userRepo.findOne({ where: { id: authUser.id } as any });
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    if (email && email !== user.email) {
      const existingUser = await userRepo.findOne({ where: { email } as any });
      if (existingUser) {
        res.status(409).json({ error: 'Este email já está em uso por outra conta' });
        return;
      }
      user.email = email;
    }

    if (nome) user.nome = nome;
    
    if (senha) {
      user.senha = await bcrypt.hash(senha, 10);
    }

    await userRepo.save(user);

    // Gerar um novo token caso os dados tenham mudado
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, nome: user.nome, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error('Erro ao atualizar usuário:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/auth/me
router.delete('/me', authMiddleware, async (req: Request, res: Response) => {
  try {
    const authUser = (req as any).user;
    const userRepo = AppDataSource.getRepository<IUser>(UserEntity);
    const orderRepo = AppDataSource.getRepository<IOrder>(OrderEntity);

    // Deleta os pedidos do usuário em cascata antes de deletar a conta
    await orderRepo.delete({ userId: authUser.id } as any);

    const result = await userRepo.delete(authUser.id);
    if (result.affected === 0) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    res.json({ message: 'Conta deletada com sucesso' });
  } catch (err) {
    console.error('Erro ao deletar usuário:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

export default router;
