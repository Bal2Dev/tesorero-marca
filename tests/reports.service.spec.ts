import { getOverdueConsecutive } from '@/lib/services/reports.service';
import { prismaMock } from '../jest.setup';

// Helper para crear un miembro mock
function mockMember(id: string, firstName: string, lastName: string, joinDate: string, payments: { month: number; year: number; payDate: Date }[]) {
  return {
    id,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}@test.com`,
    phone: null,
    status: 'ACTIVE',
    joinDate: new Date(joinDate),
    createdAt: new Date(),
    updatedAt: new Date(),
    payments,
  };
}

describe('getOverdueConsecutive', () => {
  // Caso A: 4 meses seguidos sin pagar → moroso (overdueStreak=4)
  it('Caso A: 4 meses consecutivos sin pagar → moroso', async () => {
    // Miembro alta Enero 2025, pagó hasta Noviembre 2025. Sin pagos Dic 2025 → Mar 2026 (4 meses)
    const member = mockMember('uuid-a', 'Ana', 'Pérez', '2025-01-01', [
      { month: 1, year: 2025, payDate: new Date('2025-01-15') },
      { month: 2, year: 2025, payDate: new Date('2025-02-15') },
      { month: 3, year: 2025, payDate: new Date('2025-03-15') },
      { month: 4, year: 2025, payDate: new Date('2025-04-15') },
      { month: 5, year: 2025, payDate: new Date('2025-05-15') },
      { month: 6, year: 2025, payDate: new Date('2025-06-15') },
      { month: 7, year: 2025, payDate: new Date('2025-07-15') },
      { month: 8, year: 2025, payDate: new Date('2025-08-15') },
      { month: 9, year: 2025, payDate: new Date('2025-09-15') },
      { month: 10, year: 2025, payDate: new Date('2025-10-15') },
      { month: 11, year: 2025, payDate: new Date('2025-11-15') },
    ]);

    prismaMock.member.findMany.mockResolvedValue([member] as any);

    const result = await getOverdueConsecutive({ threshold: 4, to: '2026-03' });
    
    expect(result).toHaveLength(1);
    expect(result[0].overdueStreak).toBe(4); // Dic 2025, Ene 2026, Feb 2026, Mar 2026
    expect(result[0].fromPeriod).toBe('2025-12');
    expect(result[0].toPeriod).toBe('2026-03');
  });

  // Caso B: 2 impagos, 1 pago, 2 impagos → NO moroso (racha mayor = 2)
  it('Caso B: racha interrumpida → NO moroso', async () => {
    // Alta Ene 2026. Impago Ene, Feb. Pago Mar. Impago Abr, May.
    const member = mockMember('uuid-b', 'Luis', 'García', '2026-01-01', [
      { month: 3, year: 2026, payDate: new Date('2026-03-10') },
    ]);

    prismaMock.member.findMany.mockResolvedValue([member] as any);

    // Si cortamos en mayo 2026, la racha consecutiva hacia atrás es solo 2 (abr, may)
    const result = await getOverdueConsecutive({ threshold: 4, to: '2026-05' });
    
    expect(result).toHaveLength(0);
  });

  // Caso C: nunca pagó → como hay 12 meses de ventana fija, su racha será de 12
  it('Caso C: nunca pagó → moroso', async () => {
    const member = mockMember('uuid-c', 'María', 'López', '2025-11-01', []);

    prismaMock.member.findMany.mockResolvedValue([member] as any);

    const result = await getOverdueConsecutive({ threshold: 4, to: '2026-03' });
    
    expect(result).toHaveLength(1);
    expect(result[0].overdueStreak).toBe(12); // Ahora la ventana es de 12 meses fijos
    expect(result[0].lastPayment).toBeNull();
  });

  // Caso D: borde en 3 → NO moroso; en 4 → SÍ moroso
  it('Caso D: borde threshold 3 vs 4', async () => {
    // 3 meses sin pagar: Ene, Feb, Mar 2026. Alta Oct 2025, pagos hasta Dic 2025.
    const member = mockMember('uuid-d', 'Juan', 'Martínez', '2025-10-01', [
      { month: 10, year: 2025, payDate: new Date('2025-10-15') },
      { month: 11, year: 2025, payDate: new Date('2025-11-15') },
      { month: 12, year: 2025, payDate: new Date('2025-12-15') },
    ]);

    prismaMock.member.findMany.mockResolvedValue([member] as any);

    // Con threshold=4, racha de 3 (Ene-Mar) → NO moroso
    const result4 = await getOverdueConsecutive({ threshold: 4, to: '2026-03' });
    expect(result4).toHaveLength(0);

    // Con threshold=3, racha de 3 → SÍ moroso
    const result3 = await getOverdueConsecutive({ threshold: 3, to: '2026-03' });
    expect(result3).toHaveLength(1);
    expect(result3[0].overdueStreak).toBe(3);
  });
});
