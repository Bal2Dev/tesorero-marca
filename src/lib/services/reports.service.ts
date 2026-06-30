import prisma from '@/lib/db';

interface OverdueConsecutiveParams {
  threshold?: number;
  to?: string;      // YYYY-MM (mes de corte, default mes actual)
  windowMonths?: number; // cuántos meses evaluar hacia atrás (default 12)
}

interface OverdueConsecutiveResult {
  memberId: string;
  memberName: string;
  overdueStreak: number;
  missingPeriods: string[];
  lastPayment: string | null;
  fromPeriod: string;
  toPeriod: string;
}

/** Devuelve YYYY-MM para un año/mes dado */
function toKey(y: number, m: number) {
  return `${y}-${String(m).padStart(2, '0')}`;
}

/** Resta un mes a un par (year, month), devuelve el nuevo par */
function prevMonth(y: number, m: number): [number, number] {
  return m === 1 ? [y - 1, 12] : [y, m - 1];
}

/**
 * Calcula la racha FINAL consecutiva de meses impagos hacia atrás
 * desde el mes de corte dentro de una ventana de evaluación.
 *
 * Regla: si en los últimos windowMonths el miembro termina con
 * >= threshold meses seguidos sin pagar → es moroso.
 */
export async function getOverdueConsecutive(
  params: OverdueConsecutiveParams = {}
): Promise<OverdueConsecutiveResult[]> {
  const threshold = params.threshold ?? 4;
  const windowMonths = params.windowMonths ?? 12;

  // Mes de corte (default: mes actual)
  let toYear: number, toMonth: number;
  if (params.to) {
    const [y, m] = params.to.split('-').map(Number);
    toYear = y; toMonth = m;
  } else {
    const now = new Date();
    toYear = now.getFullYear();
    toMonth = now.getMonth() + 1;
  }

  // Traer miembros activos con todos sus pagos
  const members = await prisma.member.findMany({
    where: { status: 'ACTIVE' },
    include: {
      payments: { select: { month: true, year: true, payDate: true } }
    }
  });

  const results: OverdueConsecutiveResult[] = [];

  for (const member of members) {
    // Set de periodos pagados
    const paidSet = new Set(
      member.payments.map((p: any) => toKey(p.year, p.month))
    );
    const annualPaidYears = new Set(
      member.payments.filter((p: any) => p.month === 0).map((p: any) => p.year)
    );

    // Último pago (más reciente)
    let lastPayment: string | null = null;
    if (member.payments.length > 0) {
      const sorted = [...member.payments].sort(
        (a: any, b: any) => new Date(b.payDate).getTime() - new Date(a.payDate).getTime()
      );
      lastPayment = new Date(sorted[0].payDate).toISOString();
    }

    // Calcular racha consecutiva hacia atrás desde el mes de corte
    // hasta un máximo de windowMonths meses
    const missingPeriods: string[] = [];
    let y = toYear, m = toMonth;

    for (let i = 0; i < windowMonths; i++) {
      const key = toKey(y, m);
      if (annualPaidYears.has(y) || paidSet.has(key)) {
        break; // Encontró un pago → la racha se corta
      }
      missingPeriods.unshift(key);
      [y, m] = prevMonth(y, m);
    }

    if (missingPeriods.length >= threshold) {
      results.push({
        memberId: member.id,
        memberName: `${member.firstName} ${member.lastName}`,
        overdueStreak: missingPeriods.length,
        missingPeriods,
        lastPayment,
        fromPeriod: missingPeriods[0],
        toPeriod: missingPeriods[missingPeriods.length - 1],
      });
    }
  }

  return results;
}
