import type { WarResizableBoxSize } from './resizable-box-types.js';
import type { WarResizableBoxSizeOptions } from './resizable-box-model.js';
import type { Source } from './resizable-box-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarResizableBox } from './war-resizable-box.js';

/** Every private member the chain classes of the resizable-box share. */
export interface ResizableBoxHostInternals {
  applyingProvider: boolean;
  readonly explicit: Set<string>;
  activeHandles: ("n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw")[];
  shift: { x: number; y: number; };
  chosen: WarResizableBoxSize | null;
  resizing: boolean;
  px: (value: string | number | null, axis: "x" | "y") => number | undefined;
  getBounds: () => WarResizableBoxSizeOptions;
  sync: () => void;
  initial: { width: string; height: string; } | null;
  drag: { handle: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"; startX: number; startY: number; from: WarResizableBoxSize; shift: { x: number; y: number; }; pointerId: number; source: Source; } | null;
  commit: (next: WarResizableBoxSize, source: Source, delta: { x: number; y: number; }, final: boolean, handle?: string) => WarResizableBoxSize;
  persist: () => void;
  announceTimer: number;
  handleDragStart: (event: PointerEvent, handle: "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw", target: HTMLElement) => void;
  handleDragMove: (event: PointerEvent) => void;
  handleDragEnd: (event: PointerEvent) => void;
  constructed: boolean;
  readonly applyProvider: () => void;
  restored: boolean;
  sizes: ResizeObserver | undefined;
  readonly onWindow: () => void;
  handleDragStop: (emit: boolean) => void;
  warnedDiagnostics: boolean;
}

/** The element with its private members visible to the base classes. */
export type ResizableBoxHost = Pick<WarResizableBox, keyof WarResizableBox> & ResizableBoxHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getResizableBoxHost(element: WarElement): ResizableBoxHost {
  return element as unknown as ResizableBoxHost;
}
