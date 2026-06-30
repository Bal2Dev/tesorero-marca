'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ExpenseFormModal } from '@/components/expenses/ExpenseFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Edit2, Trash2 } from 'lucide-react';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchExpenses = async () => {
    try {
      const res = await fetch('/api/expenses');
      const data = await res.json();
      setExpenses(data.data || []);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleEdit = (expense: any) => {
    setSelectedExpense(expense);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchExpenses();
      }
    } catch (error) {
      console.error('Error deleting expense:', error);
    } finally {
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gastos</h1>
          <p className="text-foreground/70 mt-2">Registro de salidas de dinero</p>
        </div>
        <Button onClick={() => { setSelectedExpense(null); setIsModalOpen(true); }}>
          + Registrar Gasto
        </Button>
      </div>

      <Card>
        {loading ? (
          <p className="p-6 text-center text-blue-muted">Cargando gastos...</p>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Fecha</Th>
                <Th>Categoría</Th>
                <Th>Descripción</Th>
                <Th>Monto</Th>
                <Th className="text-right">Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {expenses.map(expense => (
                <Tr key={expense.id}>
                  <Td>{new Date(expense.date).toLocaleDateString('es-AR')}</Td>
                  <Td>
                    <Badge variant="default">{expense.category}</Badge>
                  </Td>
                  <Td className="text-foreground/80 max-w-xs truncate">
                    {expense.description || expense.note || '-'}
                  </Td>
                  <Td className="text-red-500 font-bold">
                    {expense.currency === 'USD' ? `USD $${expense.amount.toLocaleString('en-US')}` : `ARS $${expense.amount.toLocaleString('es-AR')}`}
                  </Td>
                  <Td className="text-right space-x-2">
                    <button 
                      onClick={() => handleEdit(expense)}
                      className="p-1 hover:bg-blue-softer text-blue-accent rounded-md transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => setDeleteConfirm(expense.id)}
                      className="p-1 hover:bg-red-50 text-red-500 rounded-md transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </Td>
                </Tr>
              ))}
              {expenses.length === 0 && (
                <Tr>
                  <Td className="text-center py-8 text-blue-muted">
                    No hay gastos registrados
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        )}
      </Card>

      <ExpenseFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchExpenses}
        expense={selectedExpense}
      />

      <ConfirmDialog 
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => deleteConfirm && handleDelete(deleteConfirm)}
        title="Eliminar Gasto"
        message="¿Estás seguro de que deseas eliminar este registro de gasto? Esta acción no se puede deshacer."
      />
    </div>
  );
}
