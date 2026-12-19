export interface WarTextBoxValueDetail {
  value: string;
}

export interface WarTextBoxValidationDetail {
  invalid: boolean;
  message: string;
}

export interface WarTextBoxValidity {
  valid: boolean;
  valueMissing: boolean;
  typeMismatch: boolean;
  patternMismatch: boolean;
  tooShort: boolean;
  tooLong: boolean;
  customError: boolean;
}

export type WarTextBoxProblem = Exclude<keyof WarTextBoxValidity, 'valid'>;

export type WarTextBoxMessages = Partial<Record<WarTextBoxProblem, string>>;
