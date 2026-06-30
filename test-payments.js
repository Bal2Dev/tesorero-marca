const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const allPayments = await prisma.payment.findMany();
  console.log('All payments:', allPayments);
  const usd = await prisma.payment.aggregate({ _sum: { amount: true }, where: { currency: 'USD' } });
  console.log('USD Aggregate:', usd);
}

main().catch(console.error).finally(() => prisma.$disconnect());
