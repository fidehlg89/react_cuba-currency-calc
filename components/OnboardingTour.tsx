
import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, CheckCircle2, Sparkles, Calculator, Settings, History } from 'lucide-react';

interface Step {
  title: string;
  content: string;
  icon: React.ReactNode;
}

interface OnboardingTourProps {
  onComplete: () => void;
}

const OnboardingTour: React.FC<OnboardingTourProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: Step[] = [
    {
      title: "¡Bienvenido a Cuba Currency Calc!",
      content: "La herramienta definitiva para manejar tus finanzas en el mercado informal cubano. Convierte entre USD, EUR, MLC y CUP de forma rápida.",
      icon: <Calculator className="w-12 h-12 text-indigo-500" />
    },
    {
      title: "Analista Inteligente",
      content: "No pierdas tiempo actualizando tasas a mano. Pega un mensaje de Telegram o sube una captura de pantalla y nuestra IA Gemini extraerá los valores por ti.",
      icon: <Sparkles className="w-12 h-12 text-indigo-500" />
    },
    {
      title: "Conversión Instantánea",
      content: "Toca cualquier tarjeta de moneda para que se convierta en la base. El resto de las tarjetas se actualizarán automáticamente al instante.",
      icon: <div className="text-4xl">🇨🇺</div>
    },
    {
      title: "Sincronización Oficial",
      content: "Si tienes un Token de la API de El Toque, puedes configurarlo en Ajustes para tener datos oficiales en tiempo real con un solo clic.",
      icon: <Settings className="w-12 h-12 text-indigo-500" />
    },
    {
      title: "Historial y Acceso Rápido",
      content: "Tus conversiones se guardan en el historial para que puedas consultarlas luego. ¡Ya estás listo para empezar!",
      icon: <History className="w-12 h-12 text-indigo-500" />
    }
  ];

  const next = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(curr => curr + 1);
    } else {
      onComplete();
    }
  };

  const prev = () => {
    if (currentStep > 0) setCurrentStep(curr => curr - 1);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden transform animate-in zoom-in-95 duration-300">
        <div className="p-8 flex flex-col items-center text-center">
          <div className="mb-6 p-4 bg-indigo-50 rounded-2xl">
            {steps[currentStep].icon}
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">
            {steps[currentStep].title}
          </h3>
          <p className="text-slate-600 leading-relaxed text-sm">
            {steps[currentStep].content}
          </p>
        </div>

        <div className="bg-slate-50 p-6 flex items-center justify-between">
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-300 ${i === currentStep ? 'w-6 bg-indigo-500' : 'w-1.5 bg-slate-300'}`} 
              />
            ))}
          </div>

          <div className="flex gap-2">
            {currentStep > 0 && (
              <button 
                onClick={prev}
                className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <button 
              onClick={next}
              className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-200"
            >
              {currentStep === steps.length - 1 ? "Comenzar" : "Siguiente"}
              {currentStep !== steps.length - 1 && <ChevronRight className="w-4 h-4" />}
              {currentStep === steps.length - 1 && <CheckCircle2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button 
          onClick={onComplete}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default OnboardingTour;
