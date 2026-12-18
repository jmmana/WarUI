export interface WarInPlaceEditorSaveContext {
  signal: AbortSignal;
  version: number;
  previous: unknown;
}

export interface WarInPlaceEditorField {
  name: string;
  label?: string;
  type?: 'text' | 'number';
  required?: boolean;
}

export interface WarInPlaceEditorSnapshot {
  editing: boolean;
  value: unknown;
  draft: unknown;
  dirty: boolean;
  saving: boolean;
  errors: string[];
  warnings: string[];
}
