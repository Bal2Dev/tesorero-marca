import React from 'react';

export function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`border border-blue-pastel bg-white px-3 py-2 rounded-lg 
        focus:outline-none focus:ring-2 focus:ring-blue-accent focus:border-blue-accent
        disabled:bg-blue-softer disabled:cursor-not-allowed
        ${className}`}
      {...props}
    />
  );
}
