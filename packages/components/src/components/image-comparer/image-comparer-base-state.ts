import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarImageComparerResult } from './image-diff.js';
import type { WarImageComparerView } from './image-comparer-types.js';

/** Private state shared by every part of the image comparer. */
export abstract class ImageComparerBaseState extends WarKitElement {
  private opener: Element | null = null;

  /** Replaces the built-in pixel comparison. */
  comparator:
    | ((
        before: string,
        after: string,
      ) => WarImageComparerResult | Promise<WarImageComparerResult>)
    | null = null;

  private views: WarImageComparerView[] = [];

  private panFrom: [number, number] | null = null;

  private sweep = 1;
}
