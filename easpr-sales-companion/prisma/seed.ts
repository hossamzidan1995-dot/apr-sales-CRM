import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  // Create admin user
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: 'admin',
      displayName: 'Dr. Hosam',
      role: 'admin',
    },
  });

  // Create agent user
  const agent = await prisma.user.upsert({
    where: { username: 'ahmed' },
    update: {},
    create: {
      username: 'ahmed',
      password: '1234',
      displayName: 'أحمد محمد',
      role: 'agent',
    },
  });

  console.log({ admin, agent });
  console.log('Seed completed!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
