/**
 * WarCurrencyInput with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCurrencyInput } from './war-currency-input.js';
import * as calculator from './features/calculator.js';
import * as money from './features/money.js';

provideFeatures(WarCurrencyInput, { calculator, money });

export * from './war-currency-input.js';
