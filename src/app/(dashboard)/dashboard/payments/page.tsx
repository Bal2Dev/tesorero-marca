'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PaymentFormModal } from '@/components/payments/PaymentFormModal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { formatARS, formatUSD } from '@/lib/utils/currency';


export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterMemberId, setFilterMemberId] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterMonth, setFilterMonth] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<any>(null);

  // Delete states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingPaymentId, setDeletingPaymentId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchMembers = async () => {
    try {
      const res = await fetch('/api/members?limit=1000');
      const json = await res.json();
      setMembers(json.data || []);
    } catch(e) {
      console.error(e);
    }
  };

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      let query = new URLSearchParams();
      if (filterMemberId) query.append('memberId', filterMemberId);
      if (filterYear) query.append('year', filterYear);
      if (filterMonth) query.append('month', filterMonth);

      // request a large limit so the UI shows all results (can be paginated later)
      query.append('limit', '10000');
      const res = await fetch(`/api/payments?${query.toString()}`);
      const json = await res.json();
      setPayments(json.data || []);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filterMemberId, filterYear, filterMonth]);

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleAdd = () => {
    setEditingPayment(null);
    setIsModalOpen(true);
  };

  const handleEdit = (payment: any) => {
    setEditingPayment(payment);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingPaymentId(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingPaymentId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/payments/${deletingPaymentId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchPayments();
      } else {
        alert('Error al eliminar');
      }
    } catch (e) {
      alert('Error de red');
    } finally {
      setIsDeleting(false);
      setIsConfirmOpen(false);
      setDeletingPaymentId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pagos y Cuotas</h1>
          <p className="text-foreground/70 mt-2">Registro histórico de pagos en ARS</p>
        </div>
        <Button onClick={handleAdd}>+ Registrar Pago</Button>
      </div>

      <Card className="bg-blue-softer flex gap-4 flex-wrap items-end">
        <div>
          <label className="block text-xs font-semibold text-blue-accent mb-1 uppercase">Miembro</label>
          <select 
            className="border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent min-w-[200px]"
            value={filterMemberId}
            onChange={(e) => setFilterMemberId(e.target.value)}
          >
            <option value="">Todos</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.lastName}, {m.firstName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-blue-accent mb-1 uppercase">Año</label>
          <Input 
            type="number" 
            placeholder="YYYY" 
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="w-24"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-blue-accent mb-1 uppercase">Mes</label>
          <select 
            className="border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent w-24"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          >
             <option value="">Todos</option>
            {Array.from({length: 12}, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <Button variant="outline" onClick={() => { setFilterMemberId(''); setFilterYear(''); setFilterMonth(''); }}>
          Limpiar Filtros
        </Button>
      </Card>

      <Card>
        {loading ? (
            <p className="text-center py-4 text-blue-muted">Cargando pagos...</p>
        ) : payments.length === 0 ? (
            <p className="text-center py-4 text-blue-muted">No hay pagos registrados para los filtros seleccionados.</p>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Fecha de Pago</Th>
                <Th>Miembro</Th>
                <Th>Monto</Th>
                <Th>Periodo Cuota</Th>
                <Th>Método</Th>
                <Th>Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {payments.map(payment => (
                <Tr key={payment.id}>
                  <Td>{new Date(payment.payDate).toLocaleDateString('es-AR')}</Td>
                  <Td className="font-medium">{payment.member ? `${payment.member.lastName}, ${payment.member.firstName}` : 'Ingresos Varios'}</Td>
                  <Td className="text-green-600 font-bold">{payment.currency === 'USD' ? formatUSD(payment.amount) : formatARS(payment.amount)}</Td>
                  <Td>{payment.month === 0 ? `Anual ${payment.year}` : `${payment.month}/${payment.year}`}</Td>
                  <Td>{payment.method}</Td>
                  <Td>
                    <div className="flex justify-start gap-2">
                      <Button variant="ghost" className="text-sm px-2 py-1" onClick={() => handleEdit(payment)}>Editar</Button>
                      <Button variant="ghost" className="text-sm px-2 py-1 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDeleteClick(payment.id)}>Eliminar</Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Card>

      <PaymentFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchPayments}
        payment={editingPayment}
        members={members}
      />

      <ConfirmDialog 
        isOpen={isConfirmOpen}
        title="Eliminar Pago"
        message="¿Estás seguro que deseas eliminar este pago? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
        isLoading={isDeleting}
      />
    </div>
  );
}
