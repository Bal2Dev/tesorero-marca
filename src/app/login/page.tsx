'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        localStorage.setItem('jwt', data.token);
        router.push('/dashboard');
      } else {
        setError(data.message || 'Error al iniciar sesión');
      }
    } catch (err) {
      setError('Error de red. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-softer p-4">
      <Card className="w-full max-w-md p-8 shadow-lg border-blue-pastel">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-accent tracking-tighter">Jorge Canning</h1>
          <p className="text-foreground/70 mt-2 text-sm">Acceso Administrativo</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm mb-4 border border-red-200">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Email</label>
            <Input 
              type="email" 
              placeholder="admin@logia.com" 
              className="w-full" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Contraseña</label>
            <Input 
              type="password" 
              placeholder="••••••••" 
              className="w-full" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              className="w-full justify-center text-lg py-3"
              disabled={loading}
            >
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-foreground/60">
          <p>Solo para personal autorizado. (Prueba con admin@logia.com / admin987)</p>
        </div>
      </Card>
    </div>
  );
}
