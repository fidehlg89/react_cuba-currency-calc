
import React from 'react';
import { CurrencyType } from './types';

export const CURRENCY_COLORS: Record<CurrencyType, string> = {
  [CurrencyType.USD]: 'text-green-600',
  [CurrencyType.EUR]: 'text-blue-600',
  [CurrencyType.MLC]: 'text-purple-600',
  [CurrencyType.CUP]: 'text-red-600',
};

export const INITIAL_RATES = {
  [CurrencyType.USD]: 320,
  [CurrencyType.EUR]: 330,
  [CurrencyType.MLC]: 275,
};
