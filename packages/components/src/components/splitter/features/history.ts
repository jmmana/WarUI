import type { WarSplitter } from '../war-splitter.js';

interface Self {
  undoStack: unknown[];
  redoStack: unknown[];
  getLayout(): unknown;
  setLayout(layout: unknown, cause: string): boolean;
}

/** Undo and redo of layout changes, loaded on the first call. */
export function undo(host: WarSplitter): boolean {
  const self = host as unknown as Self;
  const layout = self.undoStack.pop();
  if (!layout) return false;
  self.redoStack.push(self.getLayout());
  return self.setLayout(layout, 'undo');
}

export function redo(host: WarSplitter): boolean {
  const self = host as unknown as Self;
  const layout = self.redoStack.pop();
  if (!layout) return false;
  self.undoStack.push(self.getLayout());
  return self.setLayout(layout, 'undo');
}
