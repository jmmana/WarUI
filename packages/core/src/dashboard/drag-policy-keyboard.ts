import { dashboardMirrorKey } from './drag-policy-geometry.js';

/** F12 + F20: what a key does during a drag. */
export function dashboardDragKeyAction(
  key: string,
  grabbed: boolean,
): 'grab' | 'drop' | 'cancel' | 'move' | 'none' {
  if (!grabbed) return key === ' ' || key === 'Enter' ? 'grab' : 'none';
  if (key === 'Escape') return 'cancel';
  if (key === 'Enter' || key === ' ') return 'drop';
  return key.startsWith('Arrow') ? 'move' : 'none';
}


/** F20: apply an arrow key to a cell, in snap steps. */
export function dashboardKeyboardMove(
  cell: { x: number; y: number },
  key: string,
  step = 1,
  rtl = false,
): { x: number; y: number } {
  const k = dashboardMirrorKey(key, rtl);
  const d = k === 'ArrowLeft' ? [-step, 0] : k === 'ArrowRight' ? [step, 0] : k === 'ArrowUp' ? [0, -step] : k === 'ArrowDown' ? [0, step] : [0, 0];
  return { x: Math.max(0, cell.x + d[0]!), y: Math.max(0, cell.y + d[1]!) };
}


export interface DashboardDragMessages {
  start: string;
  move: string;
  collision: string;
  invalid: string;
  drop: string;
  cancel: string;
}


export const dashboardDefaultDragMessages: DashboardDragMessages = {
  start: '{title} picked up. Row {row}, column {col}.',
  move: '{title} moved to row {row}, column {col}.',
  collision: '{title} overlaps {other}; it will move.',
  invalid: '{title} cannot be dropped at row {row}, column {col}.',
  drop: '{title} dropped at row {row}, column {col}.',
  cancel: '{title} returned to row {row}, column {col}.',
};


/** F21: build a localisable announcement. */
export function dashboardAnnounceDrag(
  kind: keyof DashboardDragMessages,
  vars: Record<string, string | number>,
  messages: Partial<DashboardDragMessages> = {},
): string {
  const tpl = messages[kind] ?? dashboardDefaultDragMessages[kind];
  return tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
