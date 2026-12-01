import { GridConfigError } from './create-grid.js';
import {
  createRecalcEngine,
  type RecalcEngine,
  type RecalcEngineOptions,
  type RecalcInput,
  type RecalculatedEvent,
  type RecalcValue,
} from './formula-graph.js';

/** The fixed, locale-independent set of error codes. */
export const formulaErrorTypes = [
  '#DIV/0!',
  '#VALUE!',
  '#REF!',
  '#NAME?',
  '#N/A',
  '#NUM!',
  '#NULL!',
  '#CYCLE!',
  '#ERROR!',
] as const;
export type FormulaErrorType = (typeof formulaErrorTypes)[number];

/** An error value of a cell. `type` is a stable code, `message` is localized. */
export interface FormulaError {
  readonly type: FormulaErrorType;
  readonly message: string;
  readonly address: string;
}

export interface FormulaErrorInfo {
  readonly type: FormulaErrorType;
  readonly message: string;
  readonly cause: string;
  readonly fix: string;
}

export function isFormulaError(value: unknown): value is FormulaError {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as { type?: unknown; message?: unknown };
  return (
    typeof v.type === 'string' &&
    (formulaErrorTypes as readonly string[]).includes(v.type) &&
    typeof v.message === 'string'
  );
}

type Entry = readonly [string, string, string];
const table: Record<string, Record<FormulaErrorType, Entry>> = {
  en: {
    '#DIV/0!': [
      'Division by zero',
      'A number was divided by zero or an empty cell.',
      'Check the divisor or wrap the formula in IFERROR.',
    ],
    '#VALUE!': [
      'Wrong type of value',
      'An operand is text that cannot be read as a number, or an argument has the wrong shape.',
      'Use numbers, or fix the argument types.',
    ],
    '#REF!': [
      'Invalid reference',
      'A reference points outside the grid or a range is too large.',
      'Correct the reference or use a smaller range.',
    ],
    '#NAME?': [
      'Unknown name',
      'A function or name is not known.',
      'Check the spelling of the function name.',
    ],
    '#N/A': [
      'Value not available',
      'The value is not available, for example NA() was used.',
      'Supply the missing value or catch it with IFERROR.',
    ],
    '#NUM!': [
      'Invalid number',
      'The result is not a finite number, for example an overflow.',
      'Use smaller numbers or a different operation.',
    ],
    '#NULL!': [
      'Empty intersection',
      'Two ranges given to INTERSECT do not overlap.',
      'Use ranges that share at least one cell.',
    ],
    '#CYCLE!': [
      'Circular reference',
      'A formula depends on its own result, directly or not.',
      'Remove the circular dependency.',
    ],
    '#ERROR!': [
      'Formula syntax error',
      'The formula could not be parsed.',
      'Fix the syntax of the formula.',
    ],
  },
  es: {
    '#DIV/0!': [
      'División entre cero',
      'Se dividió un número entre cero o una celda vacía.',
      'Revise el divisor o use IFERROR.',
    ],
    '#VALUE!': [
      'Tipo de valor incorrecto',
      'Un operando es texto que no es un número o el argumento no es válido.',
      'Use números o corrija los argumentos.',
    ],
    '#REF!': [
      'Referencia no válida',
      'La referencia está fuera de la cuadrícula o el rango es demasiado grande.',
      'Corrija la referencia o use un rango menor.',
    ],
    '#NAME?': [
      'Nombre desconocido',
      'Una función o nombre no se reconoce.',
      'Revise el nombre de la función.',
    ],
    '#N/A': [
      'Valor no disponible',
      'El valor no está disponible, por ejemplo se usó NA().',
      'Proporcione el valor o use IFERROR.',
    ],
    '#NUM!': [
      'Número no válido',
      'El resultado no es un número finito.',
      'Use números menores u otra operación.',
    ],
    '#NULL!': [
      'Intersección vacía',
      'Dos rangos de INTERSECT no se superponen.',
      'Use rangos que compartan una celda.',
    ],
    '#CYCLE!': [
      'Referencia circular',
      'Una fórmula depende de su propio resultado.',
      'Elimine la dependencia circular.',
    ],
    '#ERROR!': [
      'Error de sintaxis',
      'No se pudo analizar la fórmula.',
      'Corrija la sintaxis.',
    ],
  },
};

export interface FormulaErrorsOptions extends Omit<
  RecalcEngineOptions,
  'formulas' | 'onRecalculated'
> {
  /** Locale of messages. Defaults to 'en'. */
  readonly locale?: string;
  readonly formulas?: NonNullable<RecalcEngineOptions['formulas']> & {
    /** Display text of an error cell. Defaults to the error code. */
    readonly errorRenderer?: (error: FormulaError) => string;
    /** Message overrides by locale (or language), then by error code. */
    readonly errorMessages?: Readonly<
      Record<string, Partial<Record<FormulaErrorType, string>>>
    >;
  };
}

export interface FormulaErrors {
  readonly engine: RecalcEngine;
  setCell(address: string, input: RecalcInput): RecalculatedEvent;
  setCells(
    entries:
      | Readonly<Record<string, RecalcInput>>
      | readonly (readonly [string, RecalcInput])[],
  ): RecalculatedEvent;
  /** A FormulaError object for an error cell, otherwise the plain value. */
  getCellValue(address: string): RecalcInput | FormulaError;
  isError(address: string): boolean;
  getErrorInfo(type: FormulaErrorType, locale?: string): FormulaErrorInfo;
  /** Text for exports: the error code, or the value as text. */
  getExportText(address: string): string;
  getLocale(): string;
  setLocale(locale: string): void;
  on(
    event: 'formulaError',
    listener: (error: FormulaError) => void,
  ): () => void;
  /** Writes the cell text, title and aria-describedby tooltip of an address. */
  renderCell(element: HTMLElement, address: string): void;
}

/** Formula engine with documented, typed error values. */
export function createFormulaErrors(
  options: FormulaErrorsOptions = {},
): FormulaErrors {
  const { errorRenderer, errorMessages, ...engineFormulas } =
    options.formulas ?? {};
  let locale = options.locale ?? 'en';
  const check = (value: unknown) => {
    if (typeof value !== 'string' || !value.trim())
      throw new GridConfigError('locale', 'expected a non-empty string');
  };
  check(locale);
  const listeners = new Set<(error: FormulaError) => void>();
  const norm = (a: string) => a.trim().toUpperCase();

  const info = (type: FormulaErrorType, loc = locale): FormulaErrorInfo => {
    const lang = loc.split(/[-_]/)[0]?.toLowerCase() ?? 'en';
    const rows = Object.hasOwn(table, lang) ? table[lang] : table.en;
    const entry: Entry = rows?.[type] ?? table.en?.[type] ?? ['', '', ''];
    const pick = (key: string) =>
      errorMessages && Object.hasOwn(errorMessages, key)
        ? errorMessages[key]?.[type]
        : undefined;
    return {
      type,
      message: pick(loc) ?? pick(lang) ?? entry[0],
      cause: entry[1],
      fix: entry[2],
    };
  };
  const asError = (
    address: string,
    value: RecalcValue,
  ): FormulaError | undefined =>
    typeof value === 'object' && value !== null
      ? Object.freeze({
          type: value.error,
          message: info(value.error).message,
          address,
        })
      : undefined;

  const engine: RecalcEngine = createRecalcEngine({
    formulas: engineFormulas,
    onRecalculated(event) {
      for (const address of event.changedCells) {
        const error = asError(address, engine.getValue(address));
        if (!error) continue;
        for (const l of [...listeners]) {
          try {
            l(error);
          } catch (e) {
            console.error(e);
          }
        }
      }
    },
  });
  const plain = (value: RecalcValue): RecalcInput =>
    typeof value === 'object' && value !== null ? null : value;

  return {
    engine,
    setCell: (address, input) => engine.setCell(address, input),
    setCells: (entries) => engine.setCells(entries),
    getCellValue(address) {
      const a = norm(address);
      const value = engine.getValue(a);
      return asError(a, value) ?? plain(value);
    },
    isError: (address) => {
      const a = norm(address);
      return asError(a, engine.getValue(a)) !== undefined;
    },
    getErrorInfo: (type, loc) => info(type, loc),
    getExportText(address) {
      const a = norm(address);
      const value = engine.getValue(a);
      if (typeof value === 'object' && value !== null) return value.error;
      return value === null ? '' : String(value);
    },
    getLocale: () => locale,
    setLocale(next) {
      check(next);
      locale = next;
    },
    on(_event, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    renderCell(element, address) {
      const a = norm(address);
      const value = engine.getValue(a);
      const error = asError(a, value);
      const doc = element.ownerDocument;
      if (!error) {
        const shown = plain(value);
        element.textContent = shown === null ? '' : String(shown);
        for (const name of [
          'title',
          'aria-describedby',
          'tabindex',
          'data-error',
        ])
          element.removeAttribute(name);
        return;
      }
      const detail = info(error.type);
      const id = `war-formula-error-${a}`;
      const tip = doc.createElement('span');
      tip.id = id;
      tip.hidden = true;
      tip.textContent = `${detail.message}. ${detail.cause} ${detail.fix}`;
      element.replaceChildren(
        doc.createTextNode(errorRenderer ? errorRenderer(error) : error.type),
        tip,
      );
      element.title = detail.message;
      element.tabIndex = 0;
      element.dataset.error = error.type;
      element.setAttribute('aria-describedby', id);
    },
  };
}
