import type { WarGridSystemCell } from './grid-system-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarGridSystem } from './war-grid-system.js';

/** Every private member the chain classes of the grid-system share. */
export interface GridSystemHostInternals {
  requestStats: () => void;
  apply: () => void;
  trackCount: number;
  current: string;
  width: number;
  measure: () => number;
  rects: Map<HTMLElement, DOMRect>;
  cells: () => HTMLElement[];
  read: (element: HTMLElement, name: string) => string | undefined;
  keyOf: (element: HTMLElement) => string;
  spans: Map<string, { span: number; rowSpan: number; }>;
  num: (value: string | undefined) => number | undefined;
  rank: (name: string) => number;
  payload: Map<HTMLElement, WarGridSystemCell>;
  schedule: () => void;
  tip: HTMLElement | null;
  tipText: string;
  readonly onKey: (event: KeyboardEvent) => void;
  readonly onPointerDown: (event: PointerEvent) => void;
  readonly onHover: (event: PointerEvent) => void;
  readonly onFocusIn: (event: FocusEvent) => void;
  readonly onFocusOut: () => void;
  readonly onOver: (event: MouseEvent) => void;
  sizes: ResizeObserver | undefined;
  mutations: MutationObserver | undefined;
  frame: number;
  restored: boolean;
  bind: () => void;
}

/** The element with its private members visible to the base classes. */
export type GridSystemHost = Pick<WarGridSystem, keyof WarGridSystem> & GridSystemHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getGridSystemHost(element: WarElement): GridSystemHost {
  return element as unknown as GridSystemHost;
}
