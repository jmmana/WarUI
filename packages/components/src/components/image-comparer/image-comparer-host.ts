import type {
  WarImageAlignment,
  WarImageChange,
  WarTextChange,
} from './compare-tools.js';
import type { WarImageMetadata } from './image-tools.js';
import type { WarImageComparerView } from './image-comparer-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarImageComparer } from './war-image-comparer.js';

/** Every private member the chain classes of the image-comparer share. */
export interface ImageComparerHostInternals {
  view: WarImageComparerView;
  views: WarImageComparerView[];
  alignment: (WarImageAlignment & { before: { x: number; y: number; scale: number; }; }) | null;
  loaded: Record<string, boolean>;
  metadata: Record<"before" | "after", WarImageMetadata> | null;
  loadPixels: (src: string, width: number, height: number) => Promise<ImageDataArray>;
  hist: Record<"before" | "after", number[]> | null;
  changes: WarImageChange[] | null;
  textChanges: WarTextChange[] | null;
  opener: Element | null;
  broken: Record<string, boolean>;
  points: [number, number][];
  hintGone: boolean;
  panFrom: [number, number] | null;
  samples: { before: string; after: string; } | null;
  pointerAt: { x: number; y: number; } | null;
  name: (side: "before" | "after") => string;
  readonly key: (event: KeyboardEvent) => void;
  down: (event: PointerEvent) => void;
  move: (event: PointerEvent) => void;
  up: () => void;
  valueText: () => string;
  loadMetadata: () => Promise<void>;
  loadHistogram: () => Promise<void>;
  sweep: number;
  readonly hostWidth: number;
  send: (name: string, detail: unknown, cancelable?: boolean) => boolean;
  fail: (error: unknown) => void;
  speak: (message: string, level?: 'minimal' | 'normal' | 'verbose') => void;
}

/** The element with its private members visible to the base classes. */
export type ImageComparerHost = Pick<WarImageComparer, keyof WarImageComparer> & ImageComparerHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getImageComparerHost(element: WarElement): ImageComparerHost {
  return element as unknown as ImageComparerHost;
}
