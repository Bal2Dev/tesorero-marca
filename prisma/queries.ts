/**
 * =========================================================================
 * REGLA DE DEUDA > 3 MESES (EXPLICACIÓN)
 * =========================================================================
 * Un miembro se considera moroso (> 3 meses) aplicando la siguiente lógica contable simple:
 * 
 * 1. Desde su `joinDate` (Fecha de Alta) hasta el "Mes y Año Actual", 
 *    la aplicación calcula cuántos meses TEÓRICOS de vida tiene el miembro en la logia.
 *    - Ej: Si entró en Ene-2023 y hoy es May-2023, debería tener 5 cuotas (Ene, Feb, Mar, Abr, May).
 * 
 * 2. Se cuenta la cantidad de registros en la tabla `Payment` que pertenecen a ese miembro.
 *    - Ej: Pagó solo 1. (Tiene 1 registro).
 * 
 * 3. Deuda en meses = (Meses Teóricos) - (Cantidad de Pagos Registrados).
 *    - Ej: 5 teóricos - 1 pagado = 4 meses adeudados.
 * 
 * 4. Si (Deuda en meses > 3) -> ALERTA ROJA (Miembro moroso).
 * 
 * Ventajas de este enfoque:
 * - Maneja perfectamente las "lagunas" (pagó Marzo pero no Febrero; se cuenta como 1 mes menos al total de la deuda).
 * - No dependemos de chequear la continuidad estricta, sino el balance de pagos. Las cuotas adelantadas también suman a favor.
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// =========================================================================
// QUERY 1: Obtener saldo actual (Ingresos - Gastos)
// =========================================================================
export async function getBalance() {
  // Suma de todos los pagos
  const paymentsAgg = await prisma.payment.aggregate({
    _sum: { amount: true }
  })
  
  // Suma de todos los gastos
  const expensesAgg = await prisma.expense.aggregate({
    _sum: { amount: true }
  })

  const totalIncome = paymentsAgg._sum.amount || 0;
  const totalExpense = expensesAgg._sum.amount || 0;
  const balance = totalIncome - totalExpense;

  return { totalIncome, totalExpense, balance };
}

// =========================================================================
// QUERY 2: Gastos por categoría y rango de fechas
// =========================================================================
export async function getExpensesByCategoryAndDate(startDate: Date, endDate: Date) {
  // Los agrupa por categoría y suma el amount, filtrado por fecha
  const expenses = await prisma.expense.groupBy({
    by: ['category'],
    where: {
      date: {
        gte: startDate,
        lte: endDate
      }
    },
    _sum: { amount: true },
    orderBy: {
      _sum: { amount: 'desc' }
    }
  });

  return expenses;
}

// =========================================================================
// QUERY 3: Miembros deudores > 3 meses
// =========================================================================
export async function getDefaulters() {
  // 1. Obtenemos todos los miembros activos junto a su cantidad de pagos 
  // (Prisma permite traer el count directamente en la query)
  const members = await prisma.member.findMany({
    where: { status: 'ACTIVE' },
    include: {
      _count: {
        select: { payments: true }
      }
    }
  });

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // 1-12

  const defaulters = [];

  for (const member of members) {
    const joinYear = member.joinDate.getFullYear();
    const joinMonth = member.joinDate.getMonth() + 1;

    // Fórmula para calcular la diferencia total de meses entre hoy y la fecha de alta
    const theoreticalMonths = (currentYear - joinYear) * 12 + (currentMonth - joinMonth) + 1;
    
    // Si la fecha de alta es a futuro o el mes recien empieza, al menos le contamos 1 mes (el mes en curso)
    const totalDueMonths = Math.max(theoreticalMonths, 1);
    
    // Su récord de pagos registrados
    const paidMonthsCount = member._count.payments;

    const monthsInDebt = totalDueMonths - paidMonthsCount;

    if (monthsInDebt > 3) {
      defaulters.push({
        ...member,
        monthsInDebt,
      });
    }
  }

  return defaulters;
}
