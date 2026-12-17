import type { WarElement } from '../../base/war-element.js';
import type { Breakpoint } from '@warlockcode/warui-core/dashboard/breakpoints';
import type { GridGeometry } from '@warlockcode/warui-core/dashboard/grid-geometry';
import type { CollisionConfig, LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import type { ChangeReason, DashboardChange, DashboardItem, Drag, View } from './dashboard-layout-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** Every private member the chain classes of the dashboard-layout share. */
export interface WarDashboardLayoutHostInternals {
  declared: () => DashboardItem[];
  columnsFor: (bp: Breakpoint) => number;
  bps: Breakpoint[];
  explicit: (name: string) => DashboardItem[] | undefined;
  withConstraints: (item: DashboardItem, bp: string) => DashboardItem;
  resolveBreakpointName: () => Breakpoint;
  drag: Drag | null;
  view: View;
  buildView: () => View;
  edits: Record<string, DashboardItem[]>;
  commit: (layout: readonly DashboardItem[], reason: ChangeReason, id?: string | undefined) => void;
  apply: (id: string, kind: "resize" | "move", a: number, b: number, reason: ChangeReason) => boolean;
  focusTile: (id: string) => void;
  change: (reason: ChangeReason, phase: "preview" | "commit" | "cancel", id?: string | undefined) => DashboardChange;
  order: () => DashboardItem[];
  config: (columns: number) => CollisionConfig;
  canDrag: (item: DashboardItem) => boolean;
  canResize: (item: DashboardItem) => boolean;
  focusId: string;
  tileFor: (id: string) => HTMLElement | undefined;
  preview: (x: number, y: number, w: number, h: number) => void;
  finish: (commit: boolean) => void;
  begin: (item: DashboardItem, mode: "resize" | "move", keyboard: boolean, x?: number, y?: number) => boolean;
  restoreFocus: string;
  lastBreakpoint: string;
  lastStacked: boolean;
  lastVisible: string;
  lastEdit: boolean;
  tiles: () => HTMLElement[];
  place: (el: HTMLElement, item: LayoutItem, geometry: GridGeometry) => void;
  sizeClasses: Map<string, string>;
  canEdit: (item: DashboardItem) => boolean;
  onKeyDown: (event: KeyboardEvent, item: DashboardItem) => void;
  onPointerDown: (event: PointerEvent, item: DashboardItem, mode: "resize" | "move") => void;
  mutations: MutationObserver | undefined;
}

/** The element with its private members visible to the base classes. */
export type WarDashboardLayoutHost = Pick<WarDashboardLayout, keyof WarDashboardLayout> & WarDashboardLayoutHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getDashboardLayoutHost(element: WarElement): WarDashboardLayoutHost {
  return element as unknown as WarDashboardLayoutHost;
}
