import { clamp } from '../../base/variants.js';
import { MAX_CUSTOM_SIZE, MIN_CUSTOM_SIZE } from './avatar-constants.js';
import type { AvatarHost } from './avatar-host.js';

/** Parses the custom size. */
export function parseCustomSize(value: unknown): number | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return undefined;
  const match = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(text);
  if (!match) return undefined;
  return clamp(Number(match[1]), MIN_CUSTOM_SIZE, MAX_CUSTOM_SIZE);
}

/** Computes rowMode for WarAvatar. */
export function isRowMode(host: AvatarHost): boolean {
  return Boolean(host.label?.trim() || host.subtitle?.trim());
}
