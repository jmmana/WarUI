import type { NumericTextBoxHost } from '../numeric-host.js';
import type { WarNumericChangeDetail } from '../numeric-types.js';
import type { WarNumericTextBox } from '../war-numeric-text-box.js';

/** Count-up animation, async validation, suggested values, linked fields and conversion. */
/** Runs the async validator after the debounce; only the last run applies. */
export function applyAsyncCheck(host: NumericTextBoxHost): void {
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


/** Animates the shown number from the previous value to the new one. */
export function updateShownValue(host: NumericTextBoxHost, from: number | null | undefined, to: number | null): void {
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


/** The values offered below the field, from `suggestions` and recent entries. */
export function getSuggestions(host: NumericTextBoxHost): number[] {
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

/** Re-renders when the field named by `link` changes. */
export function syncLink(host: NumericTextBoxHost): void {
  const root = host.getRootNode() as Document | ShadowRoot;
  const other = host.link ? (root.getElementById?.(host.link) ?? null) : null;
  if (other === host.linked) return;
  host.unlink?.();
  host.linked = other;
  if (!other) return;
  const refresh = () => host.requestUpdate();
  other.addEventListener('war-change', refresh);
  host.unlink = () => other.removeEventListener('war-change', refresh);
}

/** Recalculates the value from the fields named by `linkedFields`. */
export function syncFormula(host: NumericTextBoxHost): void {
  const key = `${host.formula}|${host.linkedFields}`;
  if (key === host.formulaKey) return;
  host.unformula?.();
  host.formulaKey = key;
  if (!host.formula) return;
  const root = host.getRootNode() as Document | ShadowRoot;
  const ids = host.linkedFields
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const sources = ids
    .map((id) => root.getElementById?.(id))
    .filter((node): node is HTMLElement => !!node);
  const run = () => {
    void host.loadFeatures().then(() => {
      const variables: Record<string, number> = {};
      for (const node of sources) {
        const other = (node as unknown as Partial<WarNumericTextBox>).value;
        variables[node.id.replace(/\W/g, '_')] =
          typeof other === 'number' ? other : 0;
      }
      const result = host.expression?.(host.formula, variables) ?? null;
      if (result !== host.value) {
        host.value = result;
        host.emit<WarNumericChangeDetail>('change', { value: result });
      }
    });
  };
  for (const node of sources) node.addEventListener('war-change', run);
  host.unformula = () =>
    sources.forEach((node) => node.removeEventListener('war-change', run));
  run();
}

/** Keeps the value in step with the input named by `pairWith`. */
export function syncPair(host: NumericTextBoxHost): void {
  const root = host.getRootNode() as Document | ShadowRoot;
  const other = host.pairWith
    ? (root.getElementById?.(host.pairWith) ?? null)
    : null;
  if (other === host.paired) return;
  host.unpair?.();
  host.paired = other;
  if (!other) return;
  const follow = () =>
    host.setValue(Number((other as HTMLInputElement).value));
  other.addEventListener('input', follow);
  host.unpair = () => other.removeEventListener('input', follow);
  applyPairValue(host);
}

/** Writes the value to the paired input. */
export function applyPairValue(host: NumericTextBoxHost): void {
  const other = host.paired as HTMLInputElement | null;
  if (other && host.value !== null && Number(other.value) !== host.value)
    other.value = String(host.value);
}

/** The converted value, formatted. */
export function formatConverted(host: NumericTextBoxHost): string {
  const converted = host.convertedValue;
  if (converted === null) return '';
  try {
    return (
      new Intl.NumberFormat(host.activeLocale, {
        ...(host.format === 'currency'
          ? { style: 'currency', currency: host.convertTo }
          : { maximumFractionDigits: 6 }),
      }).format(converted) +
      (host.format === 'currency' ? '' : ` ${host.convertTo}`)
    );
  } catch {
    return `${converted} ${host.convertTo}`;
  }
}

/** The message for a broken `dependsOn` relation with the field named by `link`, or ''. */
export function getLinkMessage(host: NumericTextBoxHost): string {
  const other = host.linked as WarNumericTextBox | null;
  const mine = host.value;
  if (!host.dependsOn || !other || mine === null || other.value === null)
    return '';
  const theirs = other.value;
  const ok = {
    gt: mine > theirs,
    gte: mine >= theirs,
    lt: mine < theirs,
    lte: mine <= theirs,
    eq: mine === theirs,
  }[host.dependsOn];
  return ok
    ? ''
    : host.getText('link', { relation: host.dependsOn, name: other.label || host.link });
}

/** Connects the linked, formula and paired fields after an update. */
export function syncFields(host: NumericTextBoxHost): void {
  syncLink(host);
  syncFormula(host);
  syncPair(host);
}
