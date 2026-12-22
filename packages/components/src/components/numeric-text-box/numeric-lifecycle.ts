import { syncForm } from './numeric-validation.js';
import { restore } from './numeric-validation.js';
import type { PropertyValues } from 'lit';
import { matches } from './numeric-shared.js';
import { applyNumericTokens } from './numeric-theme.js';
import type { NumericTextBoxHost } from './numeric-host.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Assist from './features/assist.js';

/** Runs a task of the assist feature, loading it first when needed. */
function handleAssist(host: NumericTextBoxHost, task: (assist: typeof Assist) => void): void {
  handleFeatureCall<typeof Assist>(host, 'assist', task);
}

/** Executes willUpdate for WarNumericTextBox. */
export function willUpdate(host: NumericTextBoxHost, changed: PropertyValues): void {
  host.renderStart = performance.now();
  if (typeof host.value !== 'number' || !Number.isFinite(host.value))
    host.value = null;
  if (changed.has('value') && !host.keepDraft) host.draft = null;
  host.keepDraft = false;
  if (host.valueType !== 'number') {
    if (host.exact !== null && host.value === null)
      host.value = Number(host.exact);
    else if (
      host.exact !== null &&
      Number(Number(host.exact).toPrecision(15)) !== host.value
    )
      host.exact = null;
  }
  if (changed.has('value') && host.asyncValidator)
    handleAssist(host, (assist) => assist.applyAsyncCheck(host));
  host.sign =
    host.signColors && host.value !== null
      ? host.value > 0
        ? 'positive'
        : host.value < 0
          ? 'negative'
          : 'zero'
      : '';
  host.touch =
    host.touchTargets === 'on' ||
    (host.touchTargets === 'auto' && matches('(pointer: coarse)'));
  const marks = host.thresholds
    .split(',')
    .map(Number)
    .filter(Number.isFinite);
  host.band =
    host.value === null
      ? 0
      : marks.filter((mark) => host.value! >= mark).length;
  if (changed.has('value') && host.animateChanges && host.draft === null)
    host.updateShownValue(
      changed.get('value') as number | null | undefined,
      host.value,
    );
  if (host.allowExpressions || host.formula) void loadFeatures(host);
  const message = host.validationMessage();
  host.invalid = message !== '';
  host.warning = !host.invalid && host.warningMessage() !== '';
  host.dirty = host.value !== host.initialValue;
  host.valid =
    !host.invalid && host.value !== null && (host.touched || host.dirty);
}

/** Computes featuresReady for WarNumericTextBox. */
export function featuresReady(host: NumericTextBoxHost): Promise<void> {
  return host.features ?? Promise.resolve();
}

/** Executes loadFeatures for WarNumericTextBox. */
export function loadFeatures(host: NumericTextBoxHost): Promise<void> {
  host.features ??= import('./numeric-expression.js').then((module) => {
    host.expression = module.evaluateExpression;
  });
  return host.features;
}

/** Executes now for WarNumericTextBox. */
export function now(host: NumericTextBoxHost): number {
  return host.clock ? host.clock() : Date.now();
}

/** Executes valueText for WarNumericTextBox. */
export function valueText(host: NumericTextBoxHost): string | undefined {
  if (host.value === null) return undefined;
  const shown = host.display(host.value);
  return host.textAlternative
    ? host.textAlternative.replace('{value}', shown)
    : shown;
}

/** Computes reducedMotion for WarNumericTextBox. */
export function reducedMotion(host: NumericTextBoxHost): boolean {
  return (
    host.motion === 'reduce' ||
    (host.motion === 'auto' && matches('(prefers-reduced-motion: reduce)'))
  );
}

/** Executes firstUpdated for WarNumericTextBox. */
export function firstUpdated(host: NumericTextBoxHost): void {
  if (host.value === null && host.defaultValue !== null)
    host.value = host.defaultValue;
  restore(host);
  host.initialValue = host.value;
  host.dirty = false;
}

/** Executes focus for WarNumericTextBox. */
export function focus(host: NumericTextBoxHost, options?: FocusOptions): void {
  host.shadowRoot?.querySelector('input')?.focus(options);
}

/** Executes updated for WarNumericTextBox. */
export function updated(host: NumericTextBoxHost): void {
  if (host.perf) {
    const duration = performance.now() - host.renderStart;
    host.perfStats.renders++;
    host.perfStats.last = duration;
    if (duration > host.renderBudget) {
      host.perfStats.over++;
      host.emit('perf', { duration, budget: host.renderBudget });
    }
  }
  applyNumericTokens(host, host.activeTokens, host.appliedTokens);
  host.setAttribute('data-effective-theme', host.effectiveTheme);
  host.setAttribute('data-state', host.stateName);
  const states = getCustomStates(host.internals);
  if (states) {
    for (const name of [
      'invalid',
      'warning',
      'focused',
      'dirty',
      'touched',
    ] as const) {
      const on = host[name];
      try {
        if (on) states.add(name);
        else states.delete(name);
      } catch {
        // Custom states are not supported by host browser.
      }
    }
  }
  if (
    host.link ||
    host.formula ||
    host.pairWith ||
    host.unlink ||
    host.unformula ||
    host.unpair
  )
    handleAssist(host, (assist) => assist.syncFields(host));
  syncForm(host);
  setInternalsValidity(
    host.internals,
    host.invalid ? { customError: true } : {},
    host.validationMessage() || undefined,
  );
}

export {
  applyAsyncCheck as runAsync,
  updateShownValue as animateTo,
  getSuggestions as suggestionList,
} from './features/assist.js';
