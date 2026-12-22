/** The function library: the shared sheet functions plus the ones only this component adds. */
import { registerDateFunctions } from '../grid/sheet-date-functions.js';
import {
  createFunctionRegistry,
  type FunctionRegistry,
} from '../grid/sheet-functions.js';
import { registerLogicTextFunctions } from '../grid/sheet-logic-text-functions.js';
import { registerLookupFunctions } from '../grid/sheet-lookup-functions.js';
import { registerMathFunctions } from '../grid/sheet-math-functions.js';
import { registerInfoFunctions } from './functions-info.js';
import { registerStatisticsFunctions } from './functions-statistics.js';
import { registerTextFunctions } from './functions-text.js';

/** A registry with every built-in function of the spreadsheet. */
export function createSpreadsheetRegistry(): FunctionRegistry {
  const registry = createFunctionRegistry();
  registerMathFunctions(registry);
  registerLogicTextFunctions(registry);
  registerLookupFunctions(registry);
  registerDateFunctions(registry);
  registerStatisticsFunctions(registry);
  registerTextFunctions(registry);
  registerInfoFunctions(registry);
  return registry;
}
