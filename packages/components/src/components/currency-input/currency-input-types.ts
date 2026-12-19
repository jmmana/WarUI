
export type WarCurrencyInputConversion = 'keep' | 'convert' | 'ask';

export type WarCurrencyInputNegative = 'minus' | 'parentheses' | 'trailing';

export type WarCurrencyInputOutOfRange = 'clamp' | 'reject' | 'flag';

export interface WarCurrencyInputChange {
  from: string;
  to: string;
  value: number | null;
}
