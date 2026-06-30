import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface PaymentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  payment?: any; // If provided, we are editing
  members: any[];
}

export function PaymentFormModal({ isOpen, onClose, onSuccess, payment, members }: PaymentFormModalProps) {
  const [formData, setFormData] = useState({
    memberId: '',
    year: new Date().getFullYear().toString(),
    startMonth: (new Date().getMonth() + 1).toString(),
    endMonth: (new Date().getMonth() + 1).toString(),
    amount: '0',
    currency: 'ARS',
    payDate: new Date().toISOString().split('T')[0],
    method: 'CASH',
    description: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (payment) {
      setFormData({
        memberId: payment.memberId || '',
        year: payment.year?.toString() || new Date().getFullYear().toString(),
        startMonth: payment.month?.toString() || (new Date().getMonth() + 1).toString(),
        endMonth: payment.month?.toString() || (new Date().getMonth() + 1).toString(),
        amount: payment.amount?.toString() || '0',
        currency: payment.currency || 'ARS',
        payDate: payment.payDate ? new Date(payment.payDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        method: payment.method || 'CASH',
        description: payment.description || '',
      });
    } else {
      setFormData({
        memberId: '',
        year: new Date().getFullYear().toString(),
        startMonth: (new Date().getMonth() + 1).toString(),
        endMonth: (new Date().getMonth() + 1).toString(),
        amount: '0',
        currency: 'ARS',
        payDate: new Date().toISOString().split('T')[0],
        method: 'CASH',
        description: '',
      });
    }
  }, [payment, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Validations
    if (!formData.memberId) {
      setError('Debes seleccionar un miembro');
      setIsLoading(false);
      return;
    }

    try {
      const url = payment ? `/api/payments/${payment.id}` : '/api/payments';
      const method = payment ? 'PUT' : 'POST';

      const sMonth = parseInt(formData.startMonth, 10);
      const eMonth = parseInt(formData.endMonth, 10);
      let monthsArr: number[] = [];
      if (!payment && sMonth <= eMonth) {
        for(let m = sMonth; m <= eMonth; m++) monthsArr.push(m);
      } else {
        monthsArr = [sMonth];
      }

      const payload = {
        ...formData,
        year: parseInt(formData.year, 10),
        months: monthsArr,
        month: sMonth,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        // MISC_INCOME no tiene memberId real; lo manejamos como null para ingresos varios
        memberId: formData.memberId === 'MISC_INCOME' ? null : formData.memberId,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Error al guardar el pago');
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
          {payment ? 'Editar Pago' : 'Registrar Pago'}
        </h3>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm mb-4 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Miembro</label>
            <select 
              required
              className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent disabled:bg-blue-softer"
              value={formData.memberId}
              onChange={e => setFormData({...formData, memberId: e.target.value})}
              disabled={!!payment} // Disable changing member when editing
            >
              <option value="">Seleccione un miembro...</option>
              <option value="MISC_INCOME">-- INGRESOS VARIOS --</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.lastName}, {m.firstName}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Año</label>
              <Input 
                type="number"
                required 
                className="w-full" 
                value={formData.year} 
                onChange={e => setFormData({...formData, year: e.target.value})}
              />
            </div>
            {!payment ? (
              <div className="flex gap-2">
                <div className="w-1/2">
                  <label className="block text-sm font-medium text-foreground mb-1">Del Mes</label>
                  <select 
                    required
                    className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent"
                    value={formData.startMonth} 
                    onChange={e => setFormData({...formData, startMonth: e.target.value})}
                  >
                    {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="w-1/2">
                  <label className="block text-sm font-medium text-foreground mb-1">Al Mes</label>
                  <select 
                    required
                    className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent"
                    value={formData.endMonth} 
                    onChange={e => setFormData({...formData, endMonth: e.target.value})}
                  >
                    {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Mes</label>
                <select 
                  required
                  className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent"
                  value={formData.startMonth} 
                  onChange={e => setFormData({...formData, startMonth: e.target.value})}
                >
                  {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            )}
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Fecha de pago</label>
              <Input 
                type="date"
                required 
                className="w-full" 
                value={formData.payDate} 
                onChange={e => setFormData({...formData, payDate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Método de pago</label>
              <select 
                className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent"
                value={formData.method}
                onChange={e => setFormData({...formData, method: e.target.value})}
              >
                <option value="CASH">Efectivo</option>
                <option value="TRANSFER">Transferencia</option>
                <option value="CARD">Tarjeta</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Descripción / Notas</label>
            <textarea 
              className="w-full border border-blue-pastel bg-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-accent min-h-[80px]"
              placeholder="Ej: Pago de cuota anual, donación, etc."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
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
