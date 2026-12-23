/* The element as its render, interaction and feature modules see it. */
import type { GeoShape } from '@warlockcode/warui-core/geo/geo-types';
import type { GeoFit, GeoView } from '@warlockcode/warui-core/geo/view';
import type { GeoColors } from './geo-map-colors.js';
import type { GeoModel } from './geo-map-model.js';
import type { WarGeoMap } from './war-geo-map.js';

export interface GeoTip {
  x: number;
  y: number;
  title: string;
  lines: string[];
}

export type GeoMapPart =
  'layers' | 'tiles' | 'table' | 'tooltip' | 'legend' | 'bindings';

/** A camera sequence as the map draws it. */
export interface GeoTour {
  render(): unknown;
}

export interface GeoMapInternals {
  shapes: GeoShape[];
  sourceState: '' | 'loading' | 'error';
  abort: AbortController | undefined;
  model: GeoModel;
  colorScale: GeoColors;
  records: Map<string, unknown>;
  view: GeoView;
  measured: number;
  tip: GeoTip | null;
  /** Indexes of the points listed because no zoom separates them. */
  stack: number[] | null;
  focusKey: string;
  markerFocus: number;
  hiddenClasses: string[];
  isTableOpen: boolean;
  announcement: string;
  isDragged: boolean;
  tour: GeoTour | undefined;
  version: number;
  readonly clipId: string;
  renderPart(name: GeoMapPart): unknown;
  toggleTable(): void;
  readonly locale: string;
  readonly resolvedLocale: string;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
  getSize(): { width: number; height: number };
  getFit(): GeoFit;
  formatText(key: string, values?: Record<string, string | number>): string;
  formatValue(value: unknown): string;
  feature<T>(name: string): T | undefined;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
}

export type GeoMapHost = Pick<WarGeoMap, keyof WarGeoMap> & GeoMapInternals;

/** Typed access to the element's private state. */
export function getGeoMapHost(element: object): GeoMapHost {
  return element as GeoMapHost;
}
