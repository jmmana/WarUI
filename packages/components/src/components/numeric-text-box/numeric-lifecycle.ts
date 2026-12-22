import type { PropertyValues } from 'lit';
import { matches } from './numeric-shared.js';
import { applyNumericTokens } from './numeric-theme.js';
import type { NumericTextBoxHost } from './numeric-host.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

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
  if (changed.has('value') && host.asyncValidator) host.runAsync();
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
    host.animateTo(
      changed.get('value') as number | null | undefined,
      host.value,
    );
  if (host.allowExpressions || host.formula) void host.loadFeatures();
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

/** Executes runAsync for WarNumericTextBox. */
export function runAsync(host: NumericTextBoxHost): void {
  clearTimeout(host.asyncTimer);
  const validator = host.asyncValidator;
  if (!validator) return;
  host.pending = true;
  host.asyncTimer = setTimeout(() => {
    const id = ++host.asyncRun;
    validator(host.value).then(
      (message) => {
        if (id !== host.asyncRun) return;
        host.asyncError = message ?? '';
        host.pending = false;
      },
      () => {
        if (id !== host.asyncRun) return;
        host.asyncError = '';
        host.pending = false;
      },
    );
  }, host.debounce);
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

/** Executes animateTo for WarNumericTextBox. */
export function animateTo(host: NumericTextBoxHost, from: number | null | undefined, to: number | null): void {
  cancelAnimationFrame(host.frame);
  if (
    typeof from !== 'number' ||
    to === null ||
    host.reducedMotion ||
    host.duration <= 0
  ) {
    host.shown = null;
    return;
  }
  const places = String(to).split('.')[1]?.length ?? 0;
  const start = performance.now();
  const tick = (): void => {
    const done = Math.min(1, (performance.now() - start) / host.duration);
    host.shown =
      done >= 1 ? null : Number((from + (to - from) * done).toFixed(places));
    if (done < 1) host.frame = requestAnimationFrame(tick);
  };
  host.frame = requestAnimationFrame(tick);
  host.shown = from;
}

/** Executes suggestionList for WarNumericTextBox. */
export function suggestionList(host: NumericTextBoxHost): number[] {
  const limit = Math.max(1, host.maxPoints);
  const range =
    /^\s*(-?\d+(?:\.\d+)?)\s*\.\.\s*(-?\d+(?:\.\d+)?)(?:\s*\.\.\s*(\d+(?:\.\d+)?))?\s*$/.exec(
      host.suggestions,
    );
  let list: number[] = [];
  if (range) {
    const from = Number(range[1]);
    const to = Number(range[2]);
    const by = Number(range[3] ?? 1) || 1;
    const count = Math.floor((to - from) / by) + 1;
    const every = Math.max(1, Math.ceil(count / limit));
    for (let n = 0; n < count && list.length < limit; n += every)
      list.push(Number((from + n * by).toPrecision(15)));
  } else {
    list = host.suggestions
      .split(',')
      .map((item) => Number(item.trim()))
      .filter((n) => Number.isFinite(n))
      .slice(0, limit);
  }
  return host.history
    ? [...new Set([...host.recent, ...list])].slice(0, limit)
    : list;
}

/** Executes firstUpdated for WarNumericTextBox. */
export function firstUpdated(host: NumericTextBoxHost): void {
  if (host.value === null && host.defaultValue !== null)
    host.value = host.defaultValue;
  host.restore();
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
  host.watchLink();
  host.watchFormula();
  host.watchPair();
  host.syncForm();
  setInternalsValidity(
    host.internals,
    host.invalid ? { customError: true } : {},
    host.validationMessage() || undefined,
  );
}
