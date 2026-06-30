import { MemberService } from './member.service';
import { prismaMock } from '../../../jest.setup';

describe('MemberService', () => {
  describe('getOverdue', () => {
    it('Debe retornar un miembro si su deuda es mayor o igual a 3 meses (Caso Feliz/Deudor)', async () => {
      
      const currentDate = new Date();
      // Simulamos que el usuario ingresó hace exactamente 5 meses
      const joinDate = new Date();
      joinDate.setMonth(currentDate.getMonth() - 5);

      prismaMock.member.findMany.mockResolvedValue([
        {
          id: '1',
          firstName: 'Jorge',
          lastName: 'Moso',
          email: 'test@test.com',
          phone: null,
          status: 'ACTIVE',
          joinDate: joinDate,
          createdAt: new Date(),
          updatedAt: new Date(),
          // Simulamos que pagó el mes de alta únicamente
          payments: [
            { month: joinDate.getUTCMonth() + 1, year: joinDate.getUTCFullYear() }
          ]
        } as any
      ]);

      const result = await MemberService.getOverdue(3);

      expect(result.length).toBe(1);
      expect(result[0].monthsInDebt).toBeGreaterThanOrEqual(3);
      expect(result[0].details).toContain('Debe');
      expect(result[0].firstName).toBe('Jorge');
    });

    it('No debe retornar al miembro si su deuda es menor a 3 meses (Caso de Borde/Al día)', async () => {
      
      const currentDate = new Date();
      // Simulamos que el usuario ingresó hace 4 meses
      const joinDate = new Date();
      joinDate.setMonth(currentDate.getMonth() - 4);

      // Generar pagos simulados para casi todos los meses
      const mockPayments = [];
      let iter = new Date(joinDate);
      for(let i = 0; i < 3; i++) {
        mockPayments.push({ month: iter.getUTCMonth() + 1, year: iter.getUTCFullYear() });
        iter.setMonth(iter.getMonth() + 1);
      }

      prismaMock.member.findMany.mockResolvedValue([
        {
          id: '2',
          firstName: 'Ana',
          lastName: 'Puntual',
          email: 'ana@test.com',
          phone: null,
          status: 'ACTIVE',
          joinDate: joinDate,
          createdAt: new Date(),
          updatedAt: new Date(),
          payments: mockPayments
        } as any
      ]);

      const result = await MemberService.getOverdue(3);

      expect(result.length).toBe(0);
    });
  });
});
