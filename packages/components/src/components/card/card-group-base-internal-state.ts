import { CardLocalize } from './card-i18n.js';
import { CompositionGuard } from './card-format.js';
import { BatchGate, AutoProps, type VirtualRange } from './card-group.js';
import type { WarCardBatch } from './war-card-group.js';
import { CardGroupLayoutPropertiesBase } from './card-group-base-layout-properties.js';

let counter = 0;

/** Holds the private controllers, caches, flags and observers of the card group. */
export class CardGroupInternalStateBase extends CardGroupLayoutPropertiesBase {
  protected readonly i18n = new CardLocalize(this);

  /** Filter, sort and visibility changes wait while an IME composition is active. */
  protected readonly composition = new CompositionGuard(this, () =>
    this.requestUpdate(),
  );

  protected readonly gate = new BatchGate();

  protected readonly auto = new AutoProps();

  protected readonly autoName = `war-card-group-${++counter}`;

  protected readonly saved = new WeakMap<HTMLElement, boolean>();

  protected readonly sizes = new Map<number, number>();

  protected readonly cache = new Map<number, unknown>();

  protected batchApi?: WarCardBatch;

  protected explicit = false;

  protected force = true;

  protected dirty = false;

  protected applying = false;

  protected fromUser = false;

  protected restored = false;

  protected mounted = false;

  protected autoRole = false;

  protected autoLabel = false;

  protected recover = false;

  protected lastCards: HTMLElement[] = [];

  protected natural: HTMLElement[] = [];

  protected shown = new Set<HTMLElement>();

  protected lastSelection = '';

  protected lastResult = '';

  protected lastSortKey = '';

  protected lastSortOrder = '';

  protected wasSorted = false;

  protected running: Animation[] = [];

  protected range: VirtualRange = { start: 0, end: 0, offset: 0, total: 0 };

  protected viewportPx = 0;

  protected resizer?: ResizeObserver;

  protected widthObserver?: ResizeObserver;

  protected lastColumns = 1;
}
