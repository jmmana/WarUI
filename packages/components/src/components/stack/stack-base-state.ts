import { WarStackBaseAxisProperties } from './stack-base-axis-properties.js';
import type { PropertyDeclaration } from 'lit';
import { PRESETTABLE } from './stack-shared.js';

/** Private state and preset-aware updates shared by every part of the stack. */
export abstract class WarStackBaseState extends WarStackBaseAxisProperties {
  /** Properties the author set; they win over the `variant` preset. */
  private explicit = new Set<string>();
  private ready = false;
  private layoutObserver: ResizeObserver | null = null;
  /** Keeps the `data-war-*` hooks and `aria-busy` in step with every property change, synchronously. */
  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
    ...rest: [boolean?, unknown?]
  ): void {
    if (
      this.ready &&
      typeof name === 'string' &&
      PRESETTABLE.has(name) &&
      !this.explicit.has(name)
    ) {
      // A value equal to the default still overrides the preset, so re-render.
      this.explicit.add(name);
      super.requestUpdate();
    }
    super.requestUpdate.call(this, name, oldValue, options, ...rest);
  }
  private stopObserving: (() => void) | undefined;
  private observedBasis = 'viewport';
}
