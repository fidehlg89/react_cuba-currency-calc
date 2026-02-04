
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CurrencyType, ExchangeRates, ConversionHistory } from './types';
import CurrencyCard from './components/CurrencyCard';
import RateSettings from './components/RateSettings';
import GeminiAnalyst from './components/GeminiAnalyst';
import OnboardingTour from './components/OnboardingTour';
import { Calculator, TrendingUp, History, Settings, HelpCircle, Save, Trash2, X, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  // --- PERSISTENCIA DE DATOS ---
  const [rates, setRates] = useState<ExchangeRates>(() => {
    const saved = localStorage.getItem('cuba-rates');
    return saved ? JSON.parse(saved) : {
      [CurrencyType.USD]: 320,
      [CurrencyType.EUR]: 330,
      [CurrencyType.MLC]: 275,
    };
  });

  const [elToqueToken, setElToqueToken] = useState<string>(() => {
    return localStorage.getItem('el-toque-token') || "";
  });

  const [history, setHistory] = useState<ConversionHistory[]>(() => {
    const saved = localStorage.getItem('cuba-history');
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [hasSeenTour, setHasSeenTour] = useState<boolean>(() => {
    return localStorage.getItem('has-seen-tour') === 'true';
  });

  const [showTour, setShowTour] = useState(!hasSeenTour);
  const [activeValue, setActiveValue] = useState<number>(1);
  const [activeCurrency, setActiveCurrency] = useState<CurrencyType>(CurrencyType.USD);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // --- EFECTOS DE GUARDADO ---
  useEffect(() => {
    localStorage.setItem('cuba-rates', JSON.stringify(rates));
  }, [rates]);

  useEffect(() => {
    localStorage.setItem('el-toque-token', elToqueToken);
  }, [elToqueToken]);

  useEffect(() => {
    localStorage.setItem('cuba-history', JSON.stringify(history));
  }, [history]);

  const completeTour = () => {
    setHasSeenTour(true);
    setShowTour(false);
    localStorage.setItem('has-seen-tour', 'true');
  };

  const restartTour = () => {
    setShowTour(true);
    setShowSettings(false);
  };

  const handleClearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      // Auto-reset de la confirmación después de 3 segundos si no se confirma
      setTimeout(() => setConfirmClear(false), 3000);
    } else {
      setHistory([]);
      localStorage.setItem('cuba-history', JSON.stringify([]));
      setConfirmClear(false);
    }
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  // --- LÓGICA DE CONVERSIÓN ---
  const conversions = useMemo(() => {
    let cupValue = 0;
    const val = isNaN(activeValue) ? 0 : activeValue;
    
    if (activeCurrency === CurrencyType.CUP) {
      cupValue = val;
    } else {
      cupValue = val * (rates[activeCurrency as keyof ExchangeRates] || 1);
    }

    return {
      [CurrencyType.CUP]: cupValue,
      [CurrencyType.USD]: cupValue / (rates[CurrencyType.USD] || 1),
      [CurrencyType.EUR]: cupValue / (rates[CurrencyType.EUR] || 1),
      [CurrencyType.MLC]: cupValue / (rates[CurrencyType.MLC] || 1),
    };
  }, [activeValue, activeCurrency, rates]);

  const handleValueChange = (val: number, type: CurrencyType) => {
    setActiveValue(isNaN(val) ? 0 : val);
    setActiveCurrency(type);
  };

  const addToHistory = useCallback(() => {
    const toCurrency = activeCurrency === CurrencyType.CUP ? CurrencyType.USD : CurrencyType.CUP;
    const newEntry: ConversionHistory = {
      id: Math.random().toString(36).substr(2, 9),
      fromValue: activeValue,
      fromCurrency: activeCurrency,
      toValue: conversions[toCurrency],
      toCurrency: toCurrency,
      timestamp: Date.now(),
    };
    setHistory(prev => [newEntry, ...prev].slice(0, 30));
  }, [activeValue, activeCurrency, conversions]);

  return (
    <div className="min-h-screen pb-20 md:pb-10 bg-slate-50">
      {showTour && <OnboardingTour onComplete={completeTour} />}

      <header className="bg-indigo-600 text-white p-6 shadow-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Calculator className="w-6 h-6" />
              Cuba Currency Calc
            </h1>
            <p className="text-indigo-100 text-sm hidden sm:block">Gestión inteligente de divisas</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={restartTour}
              className="p-2 hover:bg-indigo-500 rounded-full transition-colors"
              title="Ver Guía de Ayuda"
            >
              <HelpCircle className="w-6 h-6" />
            </button>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-full transition-colors ${showSettings ? 'bg-indigo-800' : 'hover:bg-indigo-500'}`}
              title="Configuración"
            >
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
        {showSettings && (
          <div className="animate-in slide-in-from-top duration-300">
            <RateSettings 
              rates={rates} 
              onRatesChange={setRates} 
              token={elToqueToken} 
              onTokenChange={setElToqueToken}
            />
          </div>
        )}

        <GeminiAnalyst 
          currentRates={rates} 
          onUpdateRates={setRates} 
          apiToken={elToqueToken}
        />

        <div className="flex justify-between items-center mb-2">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Conversor de Moneda</h2>
          <button 
            onClick={addToHistory}
            className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-200 transition-colors active:scale-95"
          >
            <Save className="w-3.5 h-3.5" />
            GUARDAR CÁLCULO
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CurrencyCard 
            type={CurrencyType.CUP} 
            value={conversions[CurrencyType.CUP]} 
            isActive={activeCurrency === CurrencyType.CUP}
            onChange={(v) => handleValueChange(v, CurrencyType.CUP)}
          />
          <CurrencyCard 
            type={CurrencyType.USD} 
            value={conversions[CurrencyType.USD]} 
            isActive={activeCurrency === CurrencyType.USD}
            rate={rates[CurrencyType.USD]}
            onChange={(v) => handleValueChange(v, CurrencyType.USD)}
          />
          <CurrencyCard 
            type={CurrencyType.EUR} 
            value={conversions[CurrencyType.EUR]} 
            isActive={activeCurrency === CurrencyType.EUR}
            rate={rates[CurrencyType.EUR]}
            onChange={(v) => handleValueChange(v, CurrencyType.EUR)}
          />
          <CurrencyCard 
            type={CurrencyType.MLC} 
            value={conversions[CurrencyType.MLC]} 
            isActive={activeCurrency === CurrencyType.MLC}
            rate={rates[CurrencyType.MLC]}
            onChange={(v) => handleValueChange(v, CurrencyType.MLC)}
          />
        </div>

        {/* --- SECCIÓN DE HISTORIAL --- */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-800">
              <History className="w-5 h-5 text-indigo-500" />
              Historial Local Guardado
            </h2>
            {history.length > 0 && (
              <button 
                onClick={handleClearHistory}
                className={`text-xs font-bold flex items-center gap-1 px-3 py-1.5 rounded transition-all duration-200 ${
                  confirmClear 
                    ? 'bg-red-500 text-white shadow-lg' 
                    : 'bg-red-50 text-red-500 hover:bg-red-100'
                }`}
                title="Borrar todo el historial"
              >
                {confirmClear ? (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    ¿ESTÁS SEGURO?
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    LIMPIAR TODO
                  </>
                )}
              </button>
            )}
          </div>
          
          {history.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {history.map(entry => (
                <div key={entry.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center group hover:border-indigo-200 transition-all relative overflow-hidden">
                  <div className="flex flex-col z-10">
                    <span className="font-bold text-slate-700">
                      {entry.fromValue.toLocaleString()} {entry.fromCurrency}
                    </span>
                    <span className="text-indigo-600 font-semibold text-sm">
                      = {entry.toValue.toLocaleString(undefined, { maximumFractionDigits: 2 })} {entry.toCurrency}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 z-10">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-slate-400">
                        {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteHistoryItem(entry.id)}
                      className="text-slate-300 hover:text-red-500 p-2 hover:bg-red-50 rounded-full transition-colors"
                      title="Eliminar este cálculo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="bg-slate-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <History className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-slate-400 text-sm italic">No hay cálculos guardados todavía.</p>
              <p className="text-[10px] text-slate-400 mt-1 uppercase">Presiona "Guardar Cálculo" para registrar uno</p>
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-6 right-6 md:hidden z-40">
        <button 
          onClick={addToHistory}
          className="bg-indigo-600 text-white p-4 rounded-full shadow-2xl active:scale-95 transition-transform flex items-center justify-center"
          title="Guardar conversión actual"
        >
          <Save className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default App;
