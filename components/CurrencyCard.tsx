
import React from 'react';
import { CurrencyType } from '../types';

interface CurrencyCardProps {
  type: CurrencyType;
  value: number;
  isActive: boolean;
  rate?: number;
  onChange: (val: number) => void;
}

const CurrencyCard: React.FC<CurrencyCardProps> = ({ type, value, isActive, rate, onChange }) => {
  const getIcon = () => {
    switch(type) {
      case CurrencyType.USD: return "🇺🇸";
      case CurrencyType.EUR: return "🇪🇺";
      case CurrencyType.MLC: return "💳";
      case CurrencyType.CUP: return "🇨🇺";
    }
  };

  const getColor = () => {
    if (isActive) return "ring-2 ring-indigo-500 border-indigo-500 bg-indigo-50/30";
    return "border-slate-200 bg-white hover:border-slate-300";
  };

  return (
    <div className={`p-5 rounded-2xl border transition-all duration-200 shadow-sm ${getColor()}`}>
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getIcon()}</span>
          <span className="font-bold text-slate-700 tracking-tight">{type}</span>
        </div>
        {rate && (
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
            1 {type} = {rate} CUP
          </span>
        )}
      </div>
      <div className="relative">
        <input 
          type="number"
          value={isActive ? undefined : value.toFixed(2)}
          defaultValue={isActive ? value : undefined}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-full text-3xl font-bold text-slate-800 bg-transparent border-none focus:ring-0 p-0 placeholder-slate-300"
          placeholder="0.00"
        />
        <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
          {type === CurrencyType.CUP ? "Pesos Cubanos" : `Equivalencia en ${type}`}
        </div>
      </div>
    </div>
  );
};

export default CurrencyCard;
