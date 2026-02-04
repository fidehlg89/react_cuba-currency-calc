
import React from 'react';
import { CurrencyType, ExchangeRates } from '../types';
import { Key } from 'lucide-react';

interface RateSettingsProps {
  rates: ExchangeRates;
  onRatesChange: (rates: ExchangeRates) => void;
  token: string;
  onTokenChange: (token: string) => void;
}

const RateSettings: React.FC<RateSettingsProps> = ({ rates, onRatesChange, token, onTokenChange }) => {
  const handleChange = (type: keyof ExchangeRates, val: string) => {
    const num = parseFloat(val) || 0;
    onRatesChange({ ...rates, [type]: num });
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-6 space-y-6">
      <div>
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Tasas Manuales (CUP)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">USD</label>
            <input 
              type="number" 
              value={rates[CurrencyType.USD]} 
              onChange={(e) => handleChange(CurrencyType.USD, e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">EUR</label>
            <input 
              type="number" 
              value={rates[CurrencyType.EUR]} 
              onChange={(e) => handleChange(CurrencyType.EUR, e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">MLC</label>
            <input 
              type="number" 
              value={rates[CurrencyType.MLC]} 
              onChange={(e) => handleChange(CurrencyType.MLC, e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <Key className="w-4 h-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">El Toque API Token</h2>
        </div>
        <p className="text-xs text-slate-400 mb-3">Necesario para la sincronización directa vía API (tasas.eltoque.com).</p>
        <input 
          type="password" 
          value={token}
          onChange={(e) => onTokenChange(e.target.value)}
          placeholder="Pega tu token aquí..."
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-mono text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
        />
        <a 
          href="https://tasas.eltoque.com/docs/" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-[10px] text-indigo-500 hover:underline mt-2 inline-block"
        >
          ¿Cómo obtener un token? Ver documentación oficial.
        </a>
      </div>
    </div>
  );
};

export default RateSettings;
