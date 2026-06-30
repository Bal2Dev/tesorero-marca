import prisma from '@/lib/db';

export class MemberService {
  /**
   * Obtiene todos los miembros con paginación
   */
  static async getAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      prisma.member.findMany({ skip, take: limit, orderBy: { lastName: 'asc' } }),
      prisma.member.count()
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  /**
   * Calcula los deudores con más de X meses de deuda
   * Regla: Evalúa los periodos teóricos desde la fecha de alta (joinDate) hasta el mes actual.
   * Cuenta específicamente cuántos periodos (año/mes) no tienen pago registrado.
   */
  static async getOverdue(monthsThreshold: number = 3) {
    const members = await prisma.member.findMany({
      where: { status: 'ACTIVE' },
      include: {
        payments: {
          select: { month: true, year: true }
        }
      }
    });

    const currentDate = new Date();
    const currentYear = currentDate.getUTCFullYear();
    const currentMonth = currentDate.getUTCMonth() + 1;

    const defaulters = [];

    for (const member of members) {
      const joinYear = member.joinDate.getUTCFullYear();
      const joinMonth = member.joinDate.getUTCMonth() + 1;
      
      const paidPeriods = new Set(member.payments.map((p: { year: number, month: number }) => `${p.year}-${String(p.month).padStart(2, '0')}`));
      const annualPaidYears = new Set(member.payments.filter((p: any) => p.month === 0).map((p: any) => p.year));
      const unpaidPeriods = [];
      
      let iterYear = joinYear;
      let iterMonth = joinMonth;
      
      // Iterar desde el alta hasta el mes actual
      while (iterYear < currentYear || (iterYear === currentYear && iterMonth <= currentMonth)) {
        const hasPaid = annualPaidYears.has(iterYear) || paidPeriods.has(`${iterYear}-${String(iterMonth).padStart(2, '0')}`);
        
        if (!hasPaid) {
          unpaidPeriods.push(`${iterYear}-${String(iterMonth).padStart(2, '0')}`);
        }
        
        iterMonth++;
        if (iterMonth > 12) {
          iterMonth = 1;
          iterYear++;
        }
      }

      if (unpaidPeriods.length >= monthsThreshold) {
        defaulters.push({
          ...member,
          monthsInDebt: unpaidPeriods.length,
          oldestDebt: unpaidPeriods[0],
          unpaidPeriods: unpaidPeriods,
          details: `Debe ${unpaidPeriods.length} periodos. El más antiguo es ${unpaidPeriods[0]}.`
        });
      }
    }

    return defaulters;
  }
}
