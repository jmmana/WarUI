/**
 * Platform layer of war-tree-grid (A14): the lifecycle events every adapter
 * relies on ('ready', 'destroy'), stable test ids, deterministic rendering,
 * and the debug overlay. It only reads public options and the rendered DOM.
 */
import type { PropertyDeclarations } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';

export interface TreePlatformProps {
  testIds?: boolean;
  testIdPrefix?: string;
  deterministic?: boolean;
  disableAnimations?: boolean;
  now?: number | (() => number);
}

export class TreePlatform {
  static properties: PropertyDeclarations = {
    testIds: { attribute: 'test-ids', type: Boolean },
    testIdPrefix: { attribute: 'test-id-prefix' },
    deterministic: { attribute: 'deterministic', type: Boolean, reflect: true },
    disableAnimations: { attribute: 'disable-animations', type: Boolean },
    now: { attribute: false },
  };

  private readyEmitted = false;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): TreePlatformProps {
    return this.grid;
  }

  /** Called after every render. */
  afterUpdate(): void {
    if (!this.readyEmitted) {
      this.readyEmitted = true;
      this.grid.announceLifecycle('ready', {
        rows: this.grid.getRows().length,
      });
    }
  }

  /** Called when the element leaves the document. */
  dispose(): void {
    if (!this.readyEmitted) return;
    this.readyEmitted = false;
    this.grid.announceLifecycle('destroy', {});
  }

  get currentTime(): number {
    const n = this.g.now;
    return typeof n === 'function' ? n() : (n ?? Date.now());
  }
}
