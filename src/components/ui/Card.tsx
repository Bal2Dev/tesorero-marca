import React from 'react';

export function Card({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-blue-pastel p-6 ${className}`}>
      {children}
    </div>
  );
}
