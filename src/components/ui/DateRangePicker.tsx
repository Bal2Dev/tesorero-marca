'use client';

import React from 'react';
import { Input } from './Input';

interface DateRangeProps {
  from: string;
  to: string;
  onChangeFrom: (val: string) => void;
  onChangeTo: (val: string) => void;
}

export function DateRangePicker({ from, to, onChangeFrom, onChangeTo }: DateRangeProps) {
  return (
    <div className="flex items-center space-x-2">
      <Input 
        type="date" 
        value={from} 
        onChange={(e) => onChangeFrom(e.target.value)} 
        aria-label="Fecha inicio"
      />
      <span className="text-blue-muted font-bold">-</span>
      <Input 
        type="date" 
        value={to} 
        onChange={(e) => onChangeTo(e.target.value)}
        aria-label="Fecha fin" 
      />
    </div>
  );
}
