import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  expense?: any; // If provided, we are editing
}

export function ExpenseFormModal({ isOpen, onClose, onSuccess, expense }: ExpenseFormModalProps) {
  const [formData, setFormData] = useState({
    category: 'OTHER',
    amount: '',
    currency: 'ARS',
    date: new Date().toISOString().split('T')[0],
    description: '',
    note: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (expense) {
      setFormData({
        category: expense.category || 'OTHER',
        amount: expense.amount?.toString() || '',
        currency: expense.currency || 'ARS',
        date: expense.date ? new Date(expense.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        description: expense.description || '',
        note: expense.note || '',
      });
    } else {
      setFormData({
        category: 'OTHER',
        amount: '',
        currency: 'ARS',
        date: new Date().toISOString().split('T')[0],
        description: '',
        note: '',
      });
    }
  }, [expense, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const url = expense ? `/api/expenses/${expense.id}` : '/api/expenses';
      const method = expense ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          currency: formData.currency,
          date: new Date(formData.date).toISOString()
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Error al guardar el gasto');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-lg border border-blue-pastel p-6 max-w-md w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        <h3 className="text-xl font-bold text-blue-accent mb-4">
          {expense ? 'Editar Gasto' : 'Registrar Gasto'}
        </h3>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm mb-4 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Categoría</label>
            <select 
              required
              className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              <option value="SUPPLIES">Suministros</option>
              <option value="MAINTENANCE">Mantenimiento</option>
              <option value="UTILITIES">Servicios</option>
              <option value="EVENTS">Eventos</option>
              <option value="OTHER">Otros</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Moneda</label>
              <select 
                className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent"
                value={formData.currency}
                onChange={e => setFormData({...formData, currency: e.target.value})}
              >
                <option value="ARS">Pesos (ARS)</option>
                <option value="USD">Dólares (USD)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Monto</label>
              <Input 
                type="number"
                step="0.01"
                required 
                className="w-full" 
                value={formData.amount} 
                onChange={e => setFormData({...formData, amount: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Fecha</label>
              <Input 
                type="date"
                required 
                className="w-full" 
                value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Descripción</label>
            <textarea 
              className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent min-h-[60px]"
              placeholder="Descripción breve..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Notas adicionales</label>
            <textarea 
              className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent min-h-[60px]"
              placeholder="Observaciones..."
              value={formData.note}
              onChange={e => setFormData({...formData, note: e.target.value})}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-blue-softer">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Guardando...' : 'Guardar'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
