import { type GridGeometry } from '@warlockcode/warui-core/dashboard/grid-geometry';
import { type SizeConstraints } from '@warlockcode/warui-core/dashboard/layout-normalize';
import { defaultBreakpoints } from '@warlockcode/warui-core/dashboard/breakpoints';
import { type LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import { type ReflowStrategy } from '@warlockcode/warui-core/dashboard/layout-reflow';
import {
  type DashboardChrome,
  type DashboardHeaderAction,
} from '@warlockcode/warui-core/dashboard/panel-definitions';

export type WarDashboardBreakpoint = (typeof defaultBreakpoints)[number];
export type WarDashboardReflowStrategy = ReflowStrategy;

/**
 * A resize handle, by the sides it moves. `e` and `w` are the end and start
 * edges of the reading direction (mirrored in right-to-left), `n` the top.
 */
export type DashboardResizeHandle =
  'n' | 'e' | 's' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface DashboardItem extends LayoutItem, SizeConstraints {
  title?: string;
  /** With the language rules: the direction of the title. @default 'auto' */
  titleDir?: 'auto' | 'ltr' | 'rtl';
  /** With the language rules: the language of the title. */
  titleLang?: string;
  icon?: string;
  subtitle?: string;
  chrome?: DashboardChrome;
  actions?: readonly DashboardHeaderAction[];
  /** Body overflow policy: scroll (default), hidden, visible or auto. */
  bodyOverflow?: string;
  content?: string;
  /** Breakpoint names where the panel shows; absent means everywhere. */
  visibleAt?: string[];
  hiddenAt?: string[];
  stackPriority?: number;
  stackHeight?: number;
  locked?: boolean;
  draggable?: boolean;
  resizable?: boolean;
  /** The resize handles of this panel; the element's `resizeHandles` otherwise. */
  resizeHandles?: readonly DashboardResizeHandle[];
  /** With the edit rules: settings shown inside this panel only in edit mode. */
  renderEditContent?: (panel: DashboardItem) => Node | string | null;
  description?: string;
  /** Size limits that replace the base ones at a breakpoint. */
  constraints?: Record<string, SizeConstraints>;
  /** Per panel token overrides, for example `--war-dash-tile-accent`. */
  tokens?: Record<string, string>;
  /** True when the position came from derivation, not from a stored layout. */
  derived?: boolean;
}

export type ChangeReason =
  'drag' | 'resize' | 'keyboard' | 'api' | 'breakpoint' | 'add' | 'remove';

export interface DashboardChange {
  layout: DashboardItem[];
  reason: ChangeReason;
  phase: 'preview' | 'commit' | 'cancel';
  breakpoint: string;
  id?: string;
}

export interface View {
  bp: WarDashboardBreakpoint;
  columns: number;
  rowHeight: number;
  gap: number;
  stacked: boolean;
  items: DashboardItem[];
  hidden: DashboardItem[];
  geometry: GridGeometry;
}

export interface DashboardDragOptions {
  handle?: string;
  cancel?: string;
  pointerTypes?: string[];
  threshold?: number;
  axis?: 'x' | 'y' | 'none';
  canDrop?: (ctx: { id: string; x: number; y: number }) => boolean;
}

export interface Drag {
  id: string;
  mode: 'move' | 'resize';
  keyboard: boolean;
  origin: DashboardItem;
  startX: number;
  startY: number;
  preview: DashboardItem[];
  invalid: boolean;
  target: { x: number; y: number; w: number; h: number };
}
