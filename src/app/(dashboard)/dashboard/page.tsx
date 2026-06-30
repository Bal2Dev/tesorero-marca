import { Card } from '@/components/ui/Card';
import { Users, AlertCircle, Wallet } from 'lucide-react';
import prisma from '@/lib/db';
import { getOverdueConsecutive } from '@/lib/services/reports.service';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export default async function DashboardPage() {
  const totalMembers = await prisma.member.count({ where: { status: 'ACTIVE' } });
  const consecutiveDefaulters = await getOverdueConsecutive({ threshold: 4 });

  const paymentsARS = await prisma.payment.aggregate({ _sum: { amount: true }, where: { currency: 'ARS' } });
  const paymentsUSD = await prisma.payment.aggregate({ _sum: { amount: true }, where: { currency: 'USD' } });
  
  const expensesARS = await prisma.expense.aggregate({ _sum: { amount: true }, where: { currency: 'ARS' } });
  const expensesUSD = await prisma.expense.aggregate({ _sum: { amount: true }, where: { currency: 'USD' } });
  
  const balanceARS = (paymentsARS._sum.amount || 0) - (expensesARS._sum.amount || 0);
  const balanceUSD = (paymentsUSD._sum.amount || 0) - (expensesUSD._sum.amount || 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-foreground/70 mt-2">Resumen general de la Logia</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-blue-soft rounded-lg text-blue-accent">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground/70">Miembros Activos</p>
            <p className="text-2xl font-bold text-foreground">{totalMembers}</p>
          </div>
        </Card>

        <Link href="/dashboard/reports">
          <Card className="flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="p-3 bg-red-50 rounded-lg text-red-600">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground/70">Morosos (consecutivos {'>'} 3)</p>
              <p className="text-2xl font-bold text-foreground">{consecutiveDefaulters.length}</p>
            </div>
          </Card>
        </Link>

        <Card className="flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-lg text-green-600">
            <Wallet size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground/70">Saldo en Cuenta</p>
            <p className="text-xl font-bold text-foreground">
              ARS: ${balanceARS.toLocaleString('es-AR')}
            </p>
            <p className="text-lg font-bold text-green-600">
              USD: ${balanceUSD.toLocaleString('en-US')}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
