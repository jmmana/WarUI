import type { WarCurrencyInputDefinition } from './money.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarCurrencyInput } from './war-currency-input.js';

/** Every private member the chain classes of the currency-input share. */
export interface CurrencyInputHostInternals {
  rules: Readonly<Record<string, WarCurrencyInputDefinition>> | undefined;
  allows: (code: string) => boolean;
  calculatorProblem: string;
  calculatorText: string;
  calculatorOpen: boolean;
  calculatorLog: { expression: string; result: string; }[];
  rejected: boolean;
  ownDecimals: boolean;
  autoDescription: boolean;
  groupWhileTyping: (event: Event) => void;
  scrubFrom: number | null;
}

/** The element with its private members visible to the base classes. */
export type CurrencyInputHost = Pick<WarCurrencyInput, keyof WarCurrencyInput> & CurrencyInputHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getCurrencyInputHost(element: WarElement): CurrencyInputHost {
  return element as unknown as CurrencyInputHost;
}
