import type { WarChip } from './war-chip.js';

export const SELECTION_MODES = ['none', 'single', 'multiple'] as const;

export const MAX_SKELETONS = 24;

export type WarChipGroupSelectionMode = (typeof SELECTION_MODES)[number];

export const ITEM_FIELDS = [
  'count',
  'tone',
  'status',
  'avatar',
  'appearance',
  'reason',
] as const;

export const PERSIST_VERSION = 1;

/** A recent or saved entry shown as an input chip with remove and pin actions. */
export interface WarChipRecent {
  value: string;
  label: string;
  pinned: boolean;
  data?: unknown;
}

/** The part of `Storage` the group uses to persist chips. */
export type WarChipStorage = Pick<
  Storage,
  'getItem' | 'setItem' | 'removeItem'
>;

export interface ChipGroupRow {
  value: string;
  label: string;
  data: unknown;
  record: Record<string, unknown>;
}

/** Parses a count into a whole number between 0 and the maximum, or the fallback. */
export function parseChipGroupCount(
  value: unknown,
  fallback: number,
  max = Infinity,
): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : fallback;
}

/** Text of a string or finite number; anything else (objects, NaN, empty text) gives undefined. */
export function getChipGroupText(value: unknown): string | undefined {
  if (typeof value === 'string') return value || undefined;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return undefined;
}

/** Tells whether a value is a plain object that is not an array. */
export function isChipGroupRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Tells whether a node is a `war-chip` element. */
export function isChipGroupChip(node: unknown): node is WarChip {
  return node instanceof HTMLElement && node.localName === 'war-chip';
}
