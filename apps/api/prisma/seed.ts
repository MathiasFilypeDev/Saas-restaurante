import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Gerando dados iniciais para teste no banco...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'admin@menuplay.com' },
    update: {},
    create: {
      email: 'admin@menuplay.com',
      name: 'Restaurante Admin',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  // Create Restaurant
  const restaurant = await prisma.restaurant.upsert({
    where: { subdomain: 'demo' },
    update: {},
    create: {
      name: 'Burger & Grill Play',
      subdomain: 'demo',
      description: 'Hamburgueria Artesanal & Grelhados Especiais',
      phone: '(11) 98765-4321',
      address: 'Av. Paulista, 1000 - São Paulo, SP',
      userId: user.id,
    },
  });

  // Create Category 1
  const categoryLanches = await prisma.category.create({
    data: {
      name: 'Hambúrgueres Artesanais',
      restaurantId: restaurant.id,
    },
  });

  // Create Products for Category 1
  await prisma.product.createMany({
    data: [
      {
        name: 'Smash Double Bacon',
        description: '2 discos de smash burger 90g, muito cheddar e bacon crocante fatiado no pão brioche artesanal.',
        price: 34.90,
        categoryId: categoryLanches.id,
        available: true,
      },
      {
        name: 'Master Trufado',
        description: 'Burger de 180g Angus, queijo ementhal, maionese trufada e cebola caramelizada.',
        price: 42.00,
        categoryId: categoryLanches.id,
        available: true,
      },
    ],
  });

  // Create Category 2
  const categoryBebidas = await prisma.category.create({
    data: {
      name: 'Bebidas & Milkshakes',
      restaurantId: restaurant.id,
    },
  });

  await prisma.product.createMany({
    data: [
      {
        name: 'Coca-Cola Zero 350ml',
        description: 'Lata trincando de gelada com fatia de limão.',
        price: 7.50,
        categoryId: categoryBebidas.id,
        available: true,
      },
      {
        name: 'Milkshake de Nutella 500ml',
        description: 'Sorvete artesanal de baunilha batido com bastante Nutella pura e chantilly.',
        price: 22.90,
        categoryId: categoryBebidas.id,
        available: true,
      },
    ],
  });

  console.log('✅ Seed executado com sucesso!');
  console.log(`👤 Usuário de teste: admin@menuplay.com | Senha: admin123`);
  console.log(`🍔 Restaurante criado no subdomínio: http://localhost:3000/demo/menu`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
