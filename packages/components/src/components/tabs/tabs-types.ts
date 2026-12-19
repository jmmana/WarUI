import type { WarTabsItem } from './types.js';

export interface Tab extends Omit<WarTabsItem, 'value'> {
  value: string;
}

export interface Edit {
  undo: () => void;
  redo: () => void;
}

export type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
