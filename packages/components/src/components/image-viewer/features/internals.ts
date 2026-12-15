import type { TemplateResult } from 'lit';
import type {
  WarImageViewerItem,
  WarImageViewerMark,
} from '../war-image-viewer.js';
import type { WarTile } from '../image-tools.js';

/**
 * Members of WarImageViewer shared with its feature modules.
 */
export interface ImageViewerInternals {
  readonly hostWidth: number;
  readonly current: WarImageViewerItem | undefined;
  readonly shown: WarImageViewerItem[];
  readonly pixel: { x: number; y: number; hex: string; css: string } | null;
  readonly edited: { url: string; width: number; height: number } | null;
  readonly metadata: [string, string][] | null;
  readonly duplicateGroups: string[][] | null;
  readonly menu: { x: number; y: number } | null;
  tileWindow: { level: number; tiles: WarTile[] } | null;
  view: {
    zoom: number;
    x: number;
    y: number;
    rotation: number;
    flipX: boolean;
    flipY: boolean;
  };
  text(key: string, params?: Record<string, string | number>): string;
  speak(message: string, level?: 'minimal' | 'normal' | 'verbose'): void;
  format(value: number | Date): string;
  isolate(text: string): TemplateResult | string;
  button(name: string): TemplateResult;
  thumb(item: WarImageViewerItem, index: number): TemplateResult;
  mark(change: WarImageViewerMark, src?: string): void;
  diagnostics(): unknown;
  editImage(): Promise<unknown>;
  setMenu(value: { x: number; y: number } | null): void;
}
