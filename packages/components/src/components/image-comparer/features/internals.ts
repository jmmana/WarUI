import type { TemplateResult } from 'lit';
import type { WarImageChange, WarTextChange } from '../compare-tools.js';
import type { WarImageMetadata } from '../image-tools.js';
import type { WarImageComparerView } from '../war-image-comparer.js';

/**
 * Members of WarImageComparer shared with its feature modules.
 */
export interface ImageComparerInternals {
  readonly view: WarImageComparerView;
  readonly metadata: Record<'before' | 'after', WarImageMetadata> | null;
  readonly hist: Record<'before' | 'after', number[]> | null;
  readonly samples: { before: string; after: string } | null;
  readonly changes: WarImageChange[] | null;
  readonly textChanges: WarTextChange[] | null;
  readonly pointerAt: { x: number; y: number } | null;
  name(side: 'before' | 'after'): string;
  text(key: string, params?: Record<string, string | number>): string;
  speak(message: string, level?: 'minimal' | 'normal' | 'verbose'): void;
  format(value: number | Date): string;
  diagnostics(): unknown;
  decide(status: 'approved' | 'rejected'): void;
  go(index: number): void;
  picture(
    src: string,
    srcset: string,
    alt: string,
    part: string,
  ): TemplateResult;
}
