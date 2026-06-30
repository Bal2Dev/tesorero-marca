import React from 'react';

export function Table({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`overflow-x-auto rounded-lg border border-blue-pastel ${className}`}>
      <table className="min-w-full divide-y divide-blue-pastel">
        {children}
      </table>
    </div>
  );
}

export function Thead({ children }: { children: React.ReactNode }) {
  return <thead className="bg-blue-soft">{children}</thead>;
}

export function Tbody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-blue-pastel bg-white">{children}</tbody>;
}

export function Tr({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return <tr className={`hover:bg-blue-softer transition-colors ${className}`}>{children}</tr>;
}

export function Th({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <th className={`px-6 py-3 text-left text-xs font-medium text-blue-accent uppercase tracking-wider ${className}`}>
      {children}
    </th>
  );
}

export function Td({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <td className={`px-6 py-4 whitespace-nowrap text-sm text-foreground ${className}`}>
      {children}
    </td>
  );
}
