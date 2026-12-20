import type { WarImageViewerView } from './image-viewer-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarImageViewer } from './war-image-viewer.js';

/** Every private member the chain classes of the image-viewer share. */
export interface ImageViewerHostInternals {
  view: WarImageViewerView;
  save: () => void;
  metadataFor: string;
  metadata: [string, string][] | null;
  duplicateGroups: string[][] | null;
  edited: { url: string; width: number; height: number; } | null;
  pixel: { x: number; y: number; hex: string; css: string; } | null;
  broken: Record<string, boolean>;
  menu: { x: number; y: number; } | null;
  readonly pointers: Map<number, [number, number]>;
  readonly key: (event: KeyboardEvent) => void;
  down: (event: PointerEvent) => void;
  drag: (event: PointerEvent) => void;
  inspect: (event: PointerEvent) => void;
  loadMetadata: () => Promise<void>;
}

/** The element with its private members visible to the base classes. */
export type ImageViewerHost = Pick<WarImageViewer, keyof WarImageViewer> & ImageViewerHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getImageViewerHost(element: WarElement): ImageViewerHost {
  return element as unknown as ImageViewerHost;
}
