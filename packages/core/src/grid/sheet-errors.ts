export const SHEET_ERROR_CODES = [
  '#DIV/0!',
  '#VALUE!',
  '#REF!',
  '#NAME?',
  '#NUM!',
  '#N/A',
  '#NULL!',
] as const;
export type SheetErrorCode = (typeof SHEET_ERROR_CODES)[number];

/** An error value a formula can produce or receive. It is a value, never a thrown exception. */
export class SheetError extends Error {
  readonly code: SheetErrorCode;
  readonly detail: string | undefined;
  constructor(code: SheetErrorCode, detail?: string) {
    super(detail ? `${code} ${detail}` : code);
    this.name = 'SheetError';
    this.code = code;
    this.detail = detail;
  }
  override toString(): string {
    return this.code;
  }
}

export function isSheetError(value: unknown): value is SheetError {
  return value instanceof SheetError;
}

const INFO: Record<SheetErrorCode, { meaning: string; fix: string }> = {
  '#DIV/0!': {
    meaning: 'A number was divided by zero or by an empty cell.',
    fix: 'Check the divisor, or wrap the formula in IFERROR.',
  },
  '#VALUE!': {
    meaning:
      'An argument has the wrong type, such as text where a number is needed.',
    fix: 'Convert the text to a number or remove it from the range.',
  },
  '#REF!': {
    meaning:
      'A reference points at a cell, row or column that no longer exists.',
    fix: 'Restore the cell or edit the reference.',
  },
  '#NAME?': {
    meaning:
      'The formula uses a function or name that is unknown or not allowed.',
    fix: 'Check the spelling and the allowed function list.',
  },
  '#NUM!': {
    meaning:
      'A number is invalid for the operation, such as the square root of a negative.',
    fix: 'Use a value inside the valid range.',
  },
  '#N/A': {
    meaning: 'A lookup found nothing.',
    fix: 'Check the lookup value and the table.',
  },
  '#NULL!': {
    meaning: 'Two ranges that should intersect do not.',
    fix: 'Check the range separator.',
  },
};

/** Documented meaning and fix for an error code. */
export function describeSheetError(code: SheetErrorCode): {
  meaning: string;
  fix: string;
} {
  return INFO[code];
}

/** Text shown in a cell and read by assistive technology. */
export function sheetErrorLabel(error: SheetError): string {
  return `${error.code} ${INFO[error.code].meaning}`;
}

/** Parses '#N/A' style text; undefined for anything else. */
export function parseSheetError(text: string): SheetError | undefined {
  const code = SHEET_ERROR_CODES.find((c) => c === text.trim().toUpperCase());
  return code ? new SheetError(code) : undefined;
}
