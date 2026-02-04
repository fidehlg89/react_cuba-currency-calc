
import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { ExchangeRates, CurrencyType, ElToqueApiResponse } from '../types';
import { Sparkles, Loader2, Image as ImageIcon, X, Globe, RefreshCw, AlertCircle, ArrowUpRight } from 'lucide-react';

interface GeminiAnalystProps {
  currentRates: ExchangeRates;
  onUpdateRates: (rates: ExchangeRates) => void;
  apiToken?: string;
}

const GeminiAnalyst: React.FC<GeminiAnalystProps> = ({ currentRates, onUpdateRates, apiToken }) => {
  const [inputText, setInputText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setError(null);
        setInsight(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const syncDirectlyWithAPI = async () => {
    if (!apiToken) {
      setError("Se requiere un Token en la configuración para conexión directa.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setInsight(null);

    try {
      const response = await fetch('https://tasas.eltoque.com/api/v1/tasa/CUP', {
        headers: {
          'Authorization': `Token ${apiToken}`
        }
      });

      if (!response.ok) {
        throw new Error(`Error de API: ${response.status}`);
      }

      const result: ElToqueApiResponse = await response.json();
      
      const newRates = { ...currentRates };
      result.data.forEach(item => {
        const val = parseFloat(item.value);
        if (item.code === 'USD') newRates[CurrencyType.USD] = val;
        if (item.code === 'EUR') newRates[CurrencyType.EUR] = val;
        if (item.code === 'MLC') newRates[CurrencyType.MLC] = val;
      });

      onUpdateRates(newRates);
      setInsight("Sincronizado exitosamente vía API directa de El Toque.");
    } catch (err) {
      console.error("API Fetch Error:", err);
      setError("Error al conectar con la API de El Toque. Verifica tu token.");
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeRates = async (useSearch: boolean = false) => {
    if (useSearch && apiToken) {
      return syncDirectlyWithAPI();
    }

    setIsLoading(true);
    setError(null);
    setInsight(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
      const model = "gemini-3-flash-preview";
      
      const config = {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            usd: { type: Type.NUMBER, description: "Valor numérico del USD en CUP" },
            eur: { type: Type.NUMBER, description: "Valor numérico del EUR en CUP" },
            mlc: { type: Type.NUMBER, description: "Valor numérico del MLC en CUP" },
            summary: { type: Type.STRING, description: "Resumen de lo que encontraste (fuente, fecha, etc)" }
          },
          required: ["usd", "eur", "mlc", "summary"]
        }
      };

      let contents: any;

      const promptText = `Eres un experto en el mercado de divisas en Cuba. Tu tarea es extraer las tasas de cambio informales para USD, EUR y MLC expresadas en CUP a partir de la imagen o el texto proporcionado.
      
      INSTRUCCIONES:
      1. Si es una captura de pantalla de 'El Toque', busca los valores de la columna 'Venta' o el valor central.
      2. Si es un mensaje de Telegram, busca patrones como 'USD a 320', 'EUR x 330', etc.
      3. Ignora precios de compra si hay de venta, prioriza el valor más alto o promedio actual.
      4. Si no encuentras un valor específico para una moneda, devuelve 0 en ese campo.
      
      CONTENIDO ADICIONAL DEL USUARIO: "${inputText}"`;

      if (selectedImage) {
        contents = {
          parts: [
            {
              inlineData: {
                mimeType: selectedImage.split(';')[0].split(':')[1],
                data: selectedImage.split(',')[1]
              }
            },
            { text: promptText }
          ]
        };
      } else {
        contents = { parts: [{ text: promptText }] };
      }

      const response = await ai.models.generateContent({
        model,
        contents,
        config
      });

      const result = JSON.parse(response.text || "{}");
      
      const updatedRates = { ...currentRates };
      let changed = false;

      if (result.usd > 0) { updatedRates[CurrencyType.USD] = result.usd; changed = true; }
      if (result.eur > 0) { updatedRates[CurrencyType.EUR] = result.eur; changed = true; }
      if (result.mlc > 0) { updatedRates[CurrencyType.MLC] = result.mlc; changed = true; }

      if (changed) {
        onUpdateRates(updatedRates);
        setInsight(result.summary);
        setInputText("");
        removeImage();
      } else {
        setInsight("No logré identificar tasas de cambio claras. Por favor, asegúrate de que el texto o la imagen sean legibles.");
      }

    } catch (err) {
      console.error("Gemini Error:", err);
      setError("Hubo un problema al procesar los datos. Intenta con una imagen más nítida.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-6 md:p-10 shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
        <Sparkles className="w-48 h-48 text-indigo-500" />
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8 relative z-10">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-600 p-3.5 rounded-2xl shadow-lg shadow-indigo-100">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-1">Analista Inteligente</h2>
            <p className="text-[10px] text-indigo-500 font-extrabold tracking-[0.2em] uppercase">Gemini 3 Flash Engine</p>
          </div>
        </div>
        
        <button 
          onClick={() => analyzeRates(true)}
          disabled={isLoading}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black transition-all shadow-sm active:scale-95 disabled:opacity-50 group ${
            apiToken 
              ? 'bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700' 
              : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100'
          }`}
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4 group-hover:rotate-12 transition-transform" />}
          {apiToken ? 'SINCRONIZAR API' : 'AUTO-ACTUALIZAR'}
        </button>
      </div>

      <div className="relative z-10 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-stretch">
          <div className="flex-1 relative">
            <textarea 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Pega un mensaje de Telegram o escribe algo..."
              className="w-full bg-slate-50 border border-slate-100 rounded-[2rem] px-6 py-5 text-sm text-slate-700 focus:bg-white focus:ring-4 focus:ring-indigo-50/50 focus:border-indigo-200 outline-none resize-none h-40 transition-all placeholder:text-slate-300 font-medium shadow-inner"
            />
            
            {/* Previsualización de imagen corregida para no tapar el botón */}
            {selectedImage && (
              <div className="absolute top-4 right-4 animate-in zoom-in-75 duration-300">
                <div className="relative group/img">
                  <img src={selectedImage} alt="Preview" className="w-24 h-24 object-cover rounded-2xl border-4 border-white shadow-2xl ring-1 ring-slate-100" />
                  <button 
                    onClick={removeImage}
                    className="absolute -top-3 -right-3 bg-slate-900 text-white rounded-full p-2 shadow-xl hover:bg-red-500 transition-colors z-20 border-2 border-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex flex-row md:flex-col gap-3 min-w-[70px]">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 md:flex-none bg-white border border-slate-100 text-slate-400 h-16 w-full md:w-16 rounded-[1.5rem] hover:bg-slate-50 hover:text-indigo-600 transition-all shadow-sm flex items-center justify-center group"
              title="Subir imagen"
            >
              <ImageIcon className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </button>
            <button 
              onClick={() => analyzeRates(false)}
              disabled={isLoading || (!inputText.trim() && !selectedImage)}
              className="flex-[2] md:flex-1 bg-indigo-600 text-white w-full md:w-16 rounded-[1.5rem] hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-300 disabled:shadow-none transition-all flex items-center justify-center shadow-xl shadow-indigo-100 group"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <ArrowUpRight className="w-8 h-8 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              )}
            </button>
          </div>
        </div>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />

      {error && (
        <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-xs font-black animate-in slide-in-from-top-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {insight && (
        <div className="mt-6 p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100/50 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="flex items-start gap-4">
            <div className="bg-white p-2 rounded-xl shadow-sm mt-1">
              <RefreshCw className="w-4 h-4 text-indigo-500 animate-spin-slow" />
            </div>
            <div>
              <span className="text-indigo-600 font-black uppercase text-[10px] tracking-[0.2em] block mb-2">IA Insights</span>
              <p className="text-sm text-slate-700 font-bold leading-relaxed">
                {insight}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeminiAnalyst;
