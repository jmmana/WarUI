import type { PropertyValues } from 'lit';
import type {
  MasonryRunGrid,
  MasonryRunMove,
  MasonryRunPacked,
  MasonryRunView,
} from './masonry-types.js';
import type { WarMasonryGeometry } from './masonry-types.js';
import type { WarMasonryItemData } from './masonry-types.js';
import type { WarMasonryPlacement } from './masonry-model.js';
import type { WarMasonryWorkerLike } from './masonry-model.js';
import type { WarMasonryPackItem } from './masonry-model.js';
import type { WarMasonryPackOptions } from './masonry-model.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarMasonry } from './war-masonry.js';

/** Every private member the chain classes of the masonry share. */
export interface MasonryHostInternals {
  createSizeObserver: () => void;
  createMutationObserver: () => void;
  createVisibilityObserver: () => void;
  hasLayoutChange: (changed: PropertyValues) => boolean;
  applyItemStyles: (view: MasonryRunView, grid: MasonryRunGrid) => void;
  computePacking: (
    view: MasonryRunView,
    grid: MasonryRunGrid,
  ) => MasonryRunPacked | undefined;
  computePlacements: (
    view: MasonryRunView,
    grid: MasonryRunGrid,
    packed: MasonryRunPacked,
  ) => MasonryRunMove[];
  applyContainerSize: (view: MasonryRunView, packed: MasonryRunPacked) => void;
  composing: boolean;
  deferred: boolean;
  schedule: () => void;
  printing: boolean;
  printSaved: Map<string, string>;
  scrollFrame: number;
  applyWindow: (sequence: HTMLElement[]) => void;
  lastSequence: HTMLElement[];
  sequence: () => HTMLElement[];
  keyOf: (element: HTMLElement) => string;
  windowRange: { start: number; end: number; realised: number; };
  geometry: Map<HTMLElement, WarMasonryGeometry>;
  readonly onScroll: () => void;
  elementOf: (key: string | number) => HTMLElement | undefined;
  positions: Map<HTMLElement, { x: number; y: number; }>;
  reduced: boolean;
  payload: Map<HTMLElement, WarMasonryItemData>;
  heights: Map<HTMLElement, number>;
  sizes: ResizeObserver | undefined;
  visibility: IntersectionObserver | undefined;
  depth: number;
  pendingLayout: boolean;
  frame: number;
  workerResult: { key: string; result: { placements: WarMasonryPlacement[]; lengths: number[]; length: number; }; } | null;
  workerKey: string;
  job: number;
  ownWorker: WarMasonryWorkerLike | null;
  run: () => void;
  everyItem: () => HTMLElement[];
  go: () => void;
  lastWidth: number;
  packRtl: () => boolean;
  effectiveGap: (width: number) => { column: number; row: number; };
  updateRoving: (sequence: HTMLElement[]) => void;
  activeColumns: () => number;
  tracks: number;
  packNow: (items: WarMasonryPackItem[], options: WarMasonryPackOptions) => { placements: WarMasonryPlacement[]; lengths: number[]; length: number; } | null;
  lengths: number[];
  play: (moves: { element: HTMLElement; from?: { x: number; y: number; } | undefined; to: { x: number; y: number; }; }[]) => void;
  watch: () => void;
  degraded: boolean;
  peers: () => MasonryHost[];
  syncing: boolean;
  motionSpec: () => { duration: number; easing: string; stagger: number; enter: "none" | "fade" | "scale"; };
  running: Animation[];
  slotted: () => HTMLElement[];
  active: number;
  grabbed: HTMLElement | null;
  grabbedFrom: number;
  readonly onKey: (event: KeyboardEvent) => void;
  readonly onPointerDown: (event: PointerEvent) => void;
  readonly onFocusIn: (event: FocusEvent) => void;
  readonly onCompose: (event: Event) => void;
  readonly onPrint: (event: Event) => void;
  readonly onWindow: () => void;
  join: () => void;
  mutations: MutationObserver | undefined;
  shown: Set<HTMLElement>;
  leave: () => void;
  bind: () => void;
  applyTokenMap: () => void;
}

/** The element with its private members visible to the base classes. */
export type MasonryHost = Pick<WarMasonry, keyof WarMasonry> & MasonryHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getMasonryHost(element: WarElement): MasonryHost {
  return element as unknown as MasonryHost;
}
