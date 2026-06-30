import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  children: React.ReactNode;
}

export function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
  const baseClasses = "px-4 py-2 rounded-lg font-medium transition-colors focus:ring-2 focus:outline-none focus:ring-blue-accent disabled:opacity-50";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all",
    secondary: "bg-blue-soft text-blue-accent hover:bg-blue-pastel",
    outline: "border border-blue-pastel text-blue-accent hover:bg-blue-softer",
    ghost: "text-blue-accent hover:bg-blue-softer"
  };

  return (
    <button className={`${baseClasses} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
