import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seedeo de base de datos...')

  // 1. Limpiar la BD para poder correr el seed varias veces
  await prisma.auditLog.deleteMany()
  await prisma.payment.deleteMany()
  await prisma.expense.deleteMany()
  await prisma.member.deleteMany()
  await prisma.setting.deleteMany()
  await prisma.user.deleteMany()

  // 2. Crear Configuración Inicial (Cuota por defecto)
  await prisma.setting.create({
    data: { key: 'DEFAULT_FEE', value: '5000' }
  })

  // 3. Crear Usuario Administrador (Password en texto plano solo para el seed, en prod se hashea)
  const admin = await prisma.user.create({
    data: { name: 'Admin Logia', email: 'admin@logia.com', password: 'hashed_password_aqui', role: 'ADMIN' }
  })

  // 4. Crear 3 Miembros (Uno antiguo al día, uno nuevo al día, uno antiguo moroso)
  const member1 = await prisma.member.create({
    data: {
      firstName: 'Jorge', lastName: 'Canning', email: 'jcanning@test.com', phone: '123456789',
      joinDate: new Date('2023-01-15T00:00:00.000Z'), status: 'ACTIVE'
    }
  })

  const member2 = await prisma.member.create({
    data: {
      firstName: 'José', lastName: 'San Martín', email: 'jsm@test.com', phone: '987654321',
      joinDate: new Date('2024-02-10T00:00:00.000Z'), status: 'ACTIVE'
    }
  })

  const member3 = await prisma.member.create({
    data: {
      firstName: 'Manuel', lastName: 'Belgrano', email: 'mb@test.com', phone: '555555555',
      joinDate: new Date('2023-05-20T00:00:00.000Z'), status: 'ACTIVE'
    }
  })

  // 5. Crear 5 Pagos
  // member1 (Jorge) paga Enero y Febrero 2024 de forma puntual
  await prisma.payment.createMany({
    data: [
      { memberId: member1.id, amount: 5000, month: 1, year: 2024, method: 'TRANSFER', payDate: new Date('2024-01-05T00:00:00.000Z') },
      { memberId: member1.id, amount: 5000, month: 2, year: 2024, method: 'CASH', payDate: new Date('2024-02-08T00:00:00.000Z') },
      // member2 (José) acaba de entrar, paga su primera cuota con un override de monto (aportó más)
      { memberId: member2.id, amount: 7500, month: 2, year: 2024, method: 'TRANSFER', payDate: new Date('2024-02-10T00:00:00.000Z') },
      // member3 (Manuel) no paga desde el año pasado, solo tiene este registro viejo
      { memberId: member3.id, amount: 4000, month: 10, year: 2023, method: 'CASH', payDate: new Date('2023-10-15T00:00:00.000Z') },
      { memberId: member3.id, amount: 4000, month: 11, year: 2023, method: 'CASH', payDate: new Date('2023-11-20T00:00:00.000Z') },
    ]
  })

  // 6. Crear 3 Gastos
  await prisma.expense.createMany({
    data: [
      { category: 'MAINTENANCE', amount: 15000, date: new Date('2024-01-10T00:00:00.000Z'), note: 'Reparación de cerradura' },
      { category: 'UTILITIES', amount: 8000, date: new Date('2024-01-25T00:00:00.000Z'), note: 'Factura de luz' },
      { category: 'SUPPLIES', amount: 3500, date: new Date('2024-02-05T00:00:00.000Z'), note: 'Café y galletitas' }
    ]
  })

  // 7. Registro en Auditoría de la creación inicial
  await prisma.auditLog.create({
    data: {
      userId: admin.id, action: 'CREATE', entity: 'System', entityId: 'seed',
      details: JSON.stringify({ note: 'Seedeo inicial completado' })
    }
  })

  console.log('✅ Base de datos poblada con éxito.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
