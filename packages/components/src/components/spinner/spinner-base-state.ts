import { type PropertyDeclaration } from 'lit';
import { SpinnerBaseStallCancelFocus } from './spinner-base-stall-cancel-focus.js';
import { getSpinnerHost } from './spinner-host.js';

export class SpinnerBaseState extends SpinnerBaseStallCancelFocus {
  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    const host = getSpinnerHost(this);
    if (
      host.defaultsInitialized &&
      !host.applyingConfigDefaults &&
      typeof name === 'string' &&
      (name === 'size' ||
        name === 'variant' ||
        name === 'color' ||
        name === 'respectReducedMotion')
    ) {
      host.explicitConfigProps.add(name);
    }
    super.requestUpdate(name, oldValue, options);
  }

  /** The host `role` is also an input; ignore the writes this element makes itself. */
  override attributeChangedCallback(
    name: string,
    previous: string | null,
    value: string | null,
  ): void {
    const host = getSpinnerHost(this);
    if (name === 'role' && host.writingRole) return;
    if (name === 'aria-label' && !host.writingRole) host.userAriaLabel = value;
    const propName =
      name === 'respect-reduced-motion'
        ? 'respectReducedMotion'
        : name === 'size' || name === 'variant' || name === 'color'
          ? name
          : undefined;
    if (propName) {
      if (value === null) {
        host.explicitConfigProps.delete(propName);
      } else if (host.appliedConfigValues[propName] !== value) {
        host.explicitConfigProps.add(propName);
      }
    }
    super.attributeChangedCallback(name, previous, value);
  }
}
