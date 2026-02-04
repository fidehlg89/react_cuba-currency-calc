
export enum CurrencyType {
  USD = 'USD',
  EUR = 'EUR',
  MLC = 'MLC',
  CUP = 'CUP'
}

export interface ExchangeRates {
  [CurrencyType.USD]: number;
  [CurrencyType.EUR]: number;
  [CurrencyType.MLC]: number;
}

export interface ConversionHistory {
  id: string;
  fromValue: number;
  fromCurrency: CurrencyType;
  toValue: number;
  toCurrency: CurrencyType;
  timestamp: number;
}

export interface ElToqueTasa {
  code: string;
  value: string;
  name: string;
  datetime: string;
}

export interface ElToqueApiResponse {
  success: boolean;
  data: ElToqueTasa[];
}
