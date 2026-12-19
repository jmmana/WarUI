
import type * as Pointer from './features/pointer.js';
import type { DashboardItem } from './dashboard-layout-types.js';

export const pick = <T>(
  value: T | Record<string, T>,
  name: string,
  order: string[],
  fallback: T,
): T => {
  if (typeof value !== 'object' || value === null) return value;
  const map = value as Record<string, T>;
  for (let i = order.indexOf(name); i >= 0; i--) {
    const key = order[i] as string;
    if (key in map) return map[key] as T;
  }
  return fallback;
};

export const stripDerived = (item: DashboardItem): DashboardItem => {
  const copy = { ...item };
  delete copy.derived;
  return copy;
};

export const num = (value: string | null): number | undefined => {
  if (value === null || value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
};
