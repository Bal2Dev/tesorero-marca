import Link from 'next/link';
import { Home, Users, CreditCard, Receipt, FileText, LogOut } from 'lucide-react';
import React from 'react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Miembros', href: '/dashboard/members', icon: Users },
  { name: 'Pagos', href: '/dashboard/payments', icon: CreditCard },
  { name: 'Gastos', href: '/dashboard/expenses', icon: Receipt },
  { name: 'Reportes', href: '/dashboard/reports', icon: FileText },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-blue-soft border-r border-blue-pastel flex flex-col h-screen overflow-y-auto">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-accent tracking-tight">Jorge Canning</h1>
        <p className="text-sm text-foreground/70 mt-1">Sistema de Gestión</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-foreground hover:bg-blue-pastel hover:text-blue-accent transition-colors font-medium"
            >
              <Icon size={20} className="text-blue-accent" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-blue-pastel mt-auto">
        <button className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-foreground hover:bg-red-50 hover:text-red-600 transition-colors font-medium">
          <LogOut size={20} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
