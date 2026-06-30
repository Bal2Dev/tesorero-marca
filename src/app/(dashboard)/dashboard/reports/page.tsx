'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { Button } from '@/components/ui/Button';
import { exportToPDF } from '@/lib/utils/pdf';
import { exportToCSV } from '@/lib/utils/csv';
import { formatARS, formatUSD } from '@/lib/utils/currency';


export default function ReportsPage() {
  const [consecutiveDefaulters, setConsecutiveDefaulters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState('');
  const [threshold, setThreshold] = useState(4);

  const [fromDate, setFromDate] = useState('2024-01-01');
  const [toDate, setToDate] = useState('2024-12-31');

  const fetchConsecutive = (t: number) => {
    setLoading(true);
    fetch(`/api/reports/overdue-consecutive?threshold=${t}`)
      .then(r => r.json())
      .then(data => { setConsecutiveDefaulters(data.data || []); setLoading(false); })
      .catch(() => { setError('Error al cargar reporte'); setLoading(false); });
  };

  useEffect(() => { fetchConsecutive(threshold); }, [threshold]);

  const handleExportConsecutive = async (format: 'pdf' | 'csv') => {
    setExporting('consec-' + format);
    try {
      const columns = [
        { header: 'Miembro', dataKey: 'memberName' },
        { header: 'Racha (meses)', dataKey: 'overdueStreak' },
        { header: 'Último Pago', dataKey: 'lastPayment' },
        { header: 'Desde', dataKey: 'fromPeriod' },
        { header: 'Hasta', dataKey: 'toPeriod' },
        { header: 'Periodos Faltantes', dataKey: 'missing' },
      ];
      const exportData = consecutiveDefaulters.length > 0
        ? consecutiveDefaulters.map(d => ({
            memberName: d.memberName,
            overdueStreak: String(d.overdueStreak),
            lastPayment: d.lastPayment ? new Date(d.lastPayment).toLocaleDateString('es-AR') : 'Nunca',
            fromPeriod: d.fromPeriod,
            toPeriod: d.toPeriod,
            missing: d.missingPeriods?.join(', ') || '-',
          }))
        : [{ memberName: 'Sin morosos', overdueStreak: '-', lastPayment: '-', fromPeriod: '-', toPeriod: '-', missing: '-' }];
      if (format === 'pdf') {
        await exportToPDF(`Morosos Consecutivos (>=${threshold} meses)`, columns, exportData, 'morosos_consecutivos');
      } else {
        exportToCSV(columns, exportData, 'morosos_consecutivos');
      }
    } finally { setExporting(''); }
  };

  const handleExportPayments = async (format: 'pdf' | 'csv') => {
    setExporting('pagos-' + format);
    try {
      const res = await fetch('/api/payments');
      const json = await res.json();
      const payments = json.data || [];
      const columns = [
        { header: 'Miembro', dataKey: 'memberName' },
        { header: 'Mes', dataKey: 'month' },
        { header: 'Año', dataKey: 'year' },
        { header: 'Monto', dataKey: 'amount' },
        { header: 'Método', dataKey: 'method' },
        { header: 'Fecha', dataKey: 'payDate' },
      ];
      let totalARS = 0;
      let totalUSD = 0;
      if (payments.length > 0) {
        payments.forEach((p: any) => {
          if (p.currency === 'USD') totalUSD += p.amount;
          else totalARS += p.amount;
        });
      }

      const exportData = payments.length > 0
        ? payments.map((p: any) => ({
            memberName: p.member ? `${p.member.lastName}, ${p.member.firstName}` : 'N/A',
            month: String(p.month), year: String(p.year), 
            amount: p.currency === 'USD' ? formatUSD(p.amount) : formatARS(p.amount),
            method: p.method, payDate: new Date(p.payDate).toLocaleDateString('es-AR'),
          }))
        : [{ memberName: 'Sin pagos', month: '-', year: '-', amount: '-', method: '-', payDate: '-' }];

      if (payments.length > 0) {
        exportData.push({
          memberName: 'TOTAL',
          month: '',
          year: '',
          amount: `${formatARS(totalARS)} / ${formatUSD(totalUSD)}`,
          method: '',
          payDate: ''
        });
      }

      if (format === 'pdf') await exportToPDF('Estado de Pago por Miembro', columns, exportData, 'pagos_logia');
      else exportToCSV(columns, exportData, 'pagos_logia');
    } finally { setExporting(''); }
  };

  const handleExportExpenses = async (format: 'pdf' | 'csv') => {
    setExporting('gastos-' + format);
    try {
      const res = await fetch('/api/expenses');
      const json = await res.json();
      const expenses = json.data || [];
      const columns = [
        { header: 'Fecha', dataKey: 'date' },
        { header: 'Categoría', dataKey: 'category' },
        { header: 'Descripción', dataKey: 'description' },
        { header: 'Monto', dataKey: 'amount' },
      ];
      let totalGastosARS = 0;
      let totalGastosUSD = 0;
      if (expenses.length > 0) {
        expenses.forEach((e: any) => {
          if (e.currency === 'USD') totalGastosUSD += e.amount;
          else totalGastosARS += e.amount;
        });
      }

      const exportData = expenses.length > 0
        ? expenses.map((e: any) => ({
            date: new Date(e.date).toLocaleDateString('es-AR'),
            category: e.category, description: e.description || e.note || '-', amount: e.currency === 'USD' ? formatUSD(e.amount) : formatARS(e.amount),
          }))
        : [{ date: '-', category: 'Sin gastos', description: '-', amount: '-' }];

      if (expenses.length > 0) {
        exportData.push({
          date: '',
          category: 'TOTAL',
          description: '',
          amount: `${formatARS(totalGastosARS)}${totalGastosUSD > 0 ? ` / ${formatUSD(totalGastosUSD)}` : ''}`
        });
      }

      if (format === 'pdf') await exportToPDF('Gastos por Categoría', columns, exportData, 'gastos_logia');
      else exportToCSV(columns, exportData, 'gastos_logia');
    } finally { setExporting(''); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reportes</h1>
          <p className="text-foreground/70 mt-2">Alertas e informes financieros exportables</p>
        </div>
      </div>

      <Card className="flex items-center gap-4 bg-blue-softer flex-wrap">
        <span className="font-medium text-blue-accent">Filtro Global:</span>
        <DateRangePicker from={fromDate} to={toDate} onChangeFrom={setFromDate} onChangeTo={setToDate} />
        <span className="font-medium text-blue-accent ml-4">Umbral moroso:</span>
        <select
          className="border border-blue-pastel bg-white px-2 py-1 rounded-lg text-sm"
          value={threshold}
          onChange={e => setThreshold(Number(e.target.value))}
        >
          {[3, 4, 5, 6].map(n => <option key={n} value={n}>{n} meses</option>)}
        </select>
      </Card>

      {/* === MOROSOS CONSECUTIVOS === */}
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: '#D95C5C' }}>
            Morosos Consecutivos (≥ {threshold} meses)
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleExportConsecutive('pdf')} disabled={!!exporting}>
              {exporting === 'consec-pdf' ? 'Generando...' : 'PDF'}
            </Button>
            <Button variant="outline" onClick={() => handleExportConsecutive('csv')} disabled={!!exporting}>
              {exporting === 'consec-csv' ? 'Generando...' : 'CSV'}
            </Button>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-center text-blue-muted">Cargando...</p>
        ) : error ? (
          <p className="p-6 text-center text-red-500">{error}</p>
        ) : consecutiveDefaulters.length === 0 ? (
          <p className="p-6 text-center text-green-600 font-medium">¡No hay miembros con {threshold}+ meses consecutivos impagos!</p>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Miembro</Th>
                <Th>Racha</Th>
                <Th>Último Pago</Th>
                <Th>Desde</Th>
                <Th>Hasta</Th>
                <Th>Periodos Faltantes</Th>
              </Tr>
            </Thead>
            <Tbody>
              {consecutiveDefaulters.map(d => (
                <Tr key={d.memberId}>
                  <Td className="font-medium">{d.memberName}</Td>
                  <Td>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#F9D5D3', color: '#D95C5C' }}>
                      {d.overdueStreak} meses
                    </span>
                  </Td>
                  <Td>{d.lastPayment ? new Date(d.lastPayment).toLocaleDateString('es-AR') : 'Nunca'}</Td>
                  <Td>{d.fromPeriod}</Td>
                  <Td>{d.toPeriod}</Td>
                  <Td className="text-xs max-w-xs truncate">{d.missingPeriods?.join(', ')}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Card>

      {/* === OTROS REPORTES === */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-bold text-blue-accent mb-2">Estado de Pago por Miembro</h3>
          <p className="text-sm text-foreground/70 mb-4">Exporta el historial completo de pagos.</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleExportPayments('pdf')} disabled={!!exporting}>
              {exporting === 'pagos-pdf' ? 'Generando...' : 'PDF'}
            </Button>
            <Button variant="outline" onClick={() => handleExportPayments('csv')} disabled={!!exporting}>
              {exporting === 'pagos-csv' ? 'Generando...' : 'CSV'}
            </Button>
          </div>
        </Card>
        <Card>
          <h3 className="text-lg font-bold text-blue-accent mb-2">Gastos por Categoría</h3>
          <p className="text-sm text-foreground/70 mb-4">Resumen de gastos agrupados.</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleExportExpenses('pdf')} disabled={!!exporting}>
              {exporting === 'gastos-pdf' ? 'Generando...' : 'PDF'}
            </Button>
            <Button variant="outline" onClick={() => handleExportExpenses('csv')} disabled={!!exporting}>
              {exporting === 'gastos-csv' ? 'Generando...' : 'CSV'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
