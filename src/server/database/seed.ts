import { AppDataSource } from './data-source';
import { IUser, UserEntity } from './entities/user.entity';
import { IProduct, ProductEntity } from './entities/product.entity';
import bcrypt from 'bcryptjs';

export async function seedAdmin(): Promise<void> {
  const userRepo = AppDataSource.getRepository<IUser>(UserEntity);

  const existingAdmin = await userRepo.findOne({ where: { role: 'admin' } as any });

  if (!existingAdmin) {
    const adminEmail = process.env['ADMIN_EMAIL'] || 'admin@gatonocartucho.com';
    const adminPassword = process.env['ADMIN_PASSWORD'] || 'admin123';

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await userRepo.save({
      nome: 'Administrador',
      email: adminEmail,
      senha: hashedPassword,
      role: 'admin',
    });

    console.log(`👤 Admin criado: ${adminEmail} / ${adminPassword}`);
  }

  const productRepo = AppDataSource.getRepository<IProduct>(ProductEntity);
  const existingProducts = await productRepo.count();

  if (existingProducts === 0) {
    const productsToSeed = [
      {
        nome: 'Controle Dreamcast Branco',
        descricao: 'Controle original para Sega Dreamcast em excelente estado.',
        preco: 149.90,
        imagemUrl: 'controle-dreamcast-branco.png',
        estoque: 5
      },
      {
        nome: 'Controle Nintendo 64',
        descricao: 'Controle clássico para N64, analógico firme.',
        preco: 120.00,
        imagemUrl: 'controle-nintendo-64.png',
        estoque: 3
      },
      {
        nome: 'Gameboy Color Amarelo',
        descricao: 'Console portátil clássico da Nintendo na cor amarela.',
        preco: 450.00,
        imagemUrl: 'gameboy-amarelo.png',
        estoque: 2
      },
      {
        nome: 'Super Nintendo Classic Edition',
        descricao: 'Versão mini do SNES com 21 jogos na memória.',
        preco: 600.00,
        imagemUrl: 'patinha.png', // Fallback to patinha or placeholder
        estoque: 10
      }
    ];

    await productRepo.save(productsToSeed);
    console.log('🎮 4 produtos iniciais cadastrados com sucesso!');
  }
}
