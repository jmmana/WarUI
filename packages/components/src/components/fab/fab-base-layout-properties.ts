import type { PropertyDeclarations } from 'lit';
import { type WarFabClock } from './fab-platform.js';
import { FabRuntimeBase } from './fab-base-runtime.js';

/** Declares the writing mode, lazy parts, test id, slot and direction properties of the FAB. */
export class FabLayoutPropertiesBase extends FabRuntimeBase {
  static override properties: PropertyDeclarations = {
    writingMode: { attribute: 'writing-mode', reflect: true },
    adapter: { attribute: false },
    maxActions: { type: Number, attribute: 'max-actions' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    loadActions: { attribute: false },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    testId: { attribute: 'test-id' },
    clock: { attribute: false },
    announcement: { state: true },
    slotted: { state: true },
    isTooltipOpen: { state: true },
    path: { state: true },
    autoDirection: { state: true },
  };

  declare writingMode: string | undefined;

  declare adapter: ((entry: unknown) => object) | undefined;

  declare maxActions: number | undefined;

  declare lazyParts: boolean;

  declare loadActions: (() => Promise<readonly object[]>) | undefined;

  declare collapseBelow: number | undefined;

  declare testId: string | undefined;

  declare clock: WarFabClock | undefined;

  declare private announcement: string;

  declare private slotted: ReadonlySet<string>;

  declare private isTooltipOpen: boolean;

  declare private path: readonly string[];

  declare private autoDirection: 'up' | 'down';

  constructor() {
    super();
    this.lazyParts = false;
    this.announcement = '';
    this.slotted = new Set();
    this.isTooltipOpen = false;
    this.path = [];
    this.autoDirection = 'up';
  }
}
