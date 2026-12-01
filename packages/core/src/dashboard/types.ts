/**
 * Shared item types for the dashboard grid model (DASH-A01, issue #263).
 *
 * Framework-free and DOM-free. Coordinates and sizes are in grid units.
 */
export interface DashboardItem {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  maxW?: number;
  minH?: number;
  maxH?: number;
  /** Unknown properties are preserved. */
  [property: string]: unknown;
}

/** Untrusted item geometry, for example parsed from saved JSON. */
export type RawDashboardItem = Readonly<Record<string, unknown>>;