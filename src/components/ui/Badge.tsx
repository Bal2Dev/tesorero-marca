import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'danger' | 'success';
  title?: string;
}

export function Badge({ children, variant = 'default', title }: BadgeProps) {
  const baseClasses = `px-2 py-1 text-xs font-semibold rounded-full ${title ? 'cursor-help' : ''}`;
  
  const variants = {
    default: "bg-blue-soft text-blue-accent border border-blue-pastel",
    danger: "bg-red-50 text-red-600 border border-red-200",
    success: "bg-green-50 text-green-600 border border-green-200"
  };

  return (
    <span className={`${baseClasses} ${variants[variant]}`} title={title}>
      {children}
    </span>
  );
}
