import prisma from '../src/lib/db';

async function main() {
  const allMembers = await prisma.member.findMany({ orderBy: { lastName: 'asc' } });
  console.log('ALL MEMBERS:', allMembers.map((r) => `${r.firstName} ${r.lastName}`).join(' | '));

  const queries = ['Jorge', 'Canning', 'José', 'San Martín', 'Belgrano'];
  for (const q of queries) {
    const terms = q.trim().split(/\s+/).filter(Boolean);
    const where: any = {};
    if (terms.length === 1) {
      where.OR = [
        { firstName: { contains: terms[0] } },
        { lastName: { contains: terms[0] } }
      ];
    } else {
      where.AND = terms.map((term) => ({
        OR: [
          { firstName: { contains: term } },
          { lastName: { contains: term } }
        ]
      }));
    }
    const results = await prisma.member.findMany({ where, take: 10 });
    console.log('QUERY:', q, 'RESULTS:', results.map((r) => `${r.firstName} ${r.lastName}`));
  }
}

main()
  .catch((err) => {
    console.error('ERROR', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
