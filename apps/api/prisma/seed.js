import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seed RNAVAV iniciado correctamente');

  // Seed seguro sin SQL crudo
  // Solo validación de conexión
  await prisma.$connect();

  console.log('✅ Conexión Prisma OK');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
