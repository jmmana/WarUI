import type { PropertyValues } from 'lit';
import { asRadioGroup } from './radio-group-host.js';
import { radioGroupOtherValue } from './logic.js';
import { watchWidth } from './radio-group-constants.js';
import type * as Persistence from './features/persistence.js';
import type { RadioGroupHost } from './radio-group-host.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Executes shouldUpdate for WarRadioGroup. */
export function shouldUpdate(host: RadioGroupHost): boolean {
  return !host.paused;
}

/** Executes firstUpdated for WarRadioGroup. */
export function firstUpdated(host: RadioGroupHost): void {
  host.feature<typeof Persistence>('persistence')?.restore(asRadioGroup(host));
}
/** Syncs persistence, responsive breakpoint watcher, remote load, linked peers, and debug output. */
function syncRadioUpdatedObservers(host: RadioGroupHost, changed: PropertyValues): void {
  if (changed.has('persistKey'))
    host.feature<typeof Persistence>('persistence')?.restore(asRadioGroup(host));
  if (changed.has('breakpoint') && host.breakpoint && !host.unwatch)
    host.unwatch = watchWidth(host, (width) => {
      // A hidden container reports no width; keep the last layout.
      if (width > 0)
        host.toggleAttribute('data-narrow', width < host.breakpoint);
    });
  if (changed.has('loadItems') && host.loadItems) void host.retry();
  if (changed.has('parent') || changed.has('exclusive')) {
    host.linked = [host.parent, host.exclusive]
      .map((id) => (id ? host.peer(id) : undefined))
      .filter((element) => element !== undefined);
    if (host.linked.length) queueMicrotask(() => host.followLinks());
  }
  if (changed.has('debug') && host.debug)
    host.panel = JSON.stringify(host.diagnostics());
}

/** Updates CSS custom properties for font scale, grid columns, swatches, tones, and spacing. */
function syncRadioCustomProps(host: RadioGroupHost): void {
  host.style.setProperty('--_font-scale', String(host.fontScale));
  if (host.columns > 0)
    host.style.setProperty('--_columns', `repeat(${host.columns}, 1fr)`);
  else host.style.removeProperty('--_columns');
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-color]',
  ))
    node.style.setProperty('--_swatch', node.dataset.color ?? '');
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-tone]',
  ))
    node.style.setProperty(
      '--_tone',
      `var(--war-color-${node.dataset.tone})`,
    );
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-space]',
  ))
    node.style.setProperty('--_space', `${node.dataset.space}px`);
}

/** Updates ElementInternals validity, form value, custom states, and data-state attribute. */
function syncRadioFormState(host: RadioGroupHost): void {
  const errors = host.errors;
  host.setValidity(
    errors.length
      ? host.required && !host.value
        ? { valueMissing: true }
        : { customError: true }
      : {},
    errors[0] ?? '',
    host.inputs()[0],
  );
  if (!host.effectivelyDisabled) {
    const value =
      host.value === radioGroupOtherValue ? host.otherText : host.value;
    setInternalsFormValue(host.internals, host.submitValue?.(value) ?? value);
  }
  const state = getCustomStates(host.internals) as Set<string> | undefined;
  const flags = {
    dirty: host.dirty,
    touched: host.touched,
    invalid: errors.length > 0,
    readonly: host.readOnly,
  };
  for (const [name, on] of Object.entries(flags)) {
    if (on) state?.add(name);
    else state?.delete(name);
  }
  host.dataset.state = host.loading
    ? 'loading'
    : host.errorState
      ? 'error'
      : host.value
        ? 'selected'
        : 'empty';}

/** Runs post-update observer syncing, custom property updates, and form-internals state updates. */
export function syncRadioUpdated(host: RadioGroupHost, changed: PropertyValues): void {
  syncRadioUpdatedObservers(host, changed);
  syncRadioCustomProps(host);
  syncRadioFormState(host);
}
