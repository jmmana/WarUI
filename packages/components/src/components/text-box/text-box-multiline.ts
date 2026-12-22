/** Multiline behaviour: sizing, wrapping and editing keys. Pure unless noted. */

export interface WarTextBoxSize {
  width: number;
  height: number;
}

export interface WarTextBoxMetrics {
  lines: number;
  rows: number;
  height: number;
  overflowing: boolean;
}

export function lineCount(text: string): number {
  return text.split('\n').length;
}

export function lineAt(text: string, caret: number): number {
  return lineCount(text.slice(0, caret));
}

export { formatHardWrap as hardWrap, applyIndent as indentText, measureRowHeight as rowHeight, updateGrownHeight as grow, type IndentResult, type GrowOptions } from './text-box-grow.js';
