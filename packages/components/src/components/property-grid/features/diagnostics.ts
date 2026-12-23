/** Development warnings about binding mistakes; loaded only when enabled. */
import { html, nothing, type TemplateResult } from 'lit';
import { devWarn } from '../../../base/dev-warn.js';
import { isEqual } from '../object-path.js';
import { getState } from '../grid-state.js';
import type { WarPropertyDiagnostic } from '../property-grid-types.js';
import type { WarPropertyGrid } from '../war-property-grid.js';
import type { GridContext } from './grid.js';

export { diagnosticsStyles as styles } from '../diagnostics-styles.js';

const DOCS =
  'https://ui.warlockcode.com/components/property-grid/PROP-A01-F26/';
/** How often each code was seen on the page, to warn once for many grids. */
const seen = new Map<string, number>();

interface Watch {
  readonly found: WarPropertyDiagnostic[];
  last: unknown;
  renewed: number;
  dismissed: boolean;
}

const watches = new WeakMap<WarPropertyGrid, Watch>();

function getWatch(host: WarPropertyGrid): Watch {
  let watch = watches.get(host);
  if (!watch)
    watches.set(
      host,
      (watch = { found: [], last: undefined, renewed: 0, dismissed: false }),
    );
  return watch;
}

function emitDiagnostic(
  host: WarPropertyGrid,
  code: string,
  message: string,
  path: readonly string[] = [],
): void {
  const watch = getWatch(host);
  if (watch.found.some((d) => d.code === code && isEqual(d.path, path))) return;
  const diagnostic = { code, message, path };
  watch.found.push(diagnostic);
  watch.dismissed = false;
  const count = (seen.get(code) ?? 0) + 1;
  seen.set(code, count);
  const grids = count > 1 ? ` (${count} grids)` : '';
  devWarn(host.localName, `${code}: ${message}${grids} ${DOCS}#${code}`, true);
  queueMicrotask(() => {
    host.onDiagnostic?.(diagnostic);
    host.requestUpdate();
  });
}

/** A new object with the same content, three renders in a row. */
function handleIdentity(host: WarPropertyGrid): void {
  const watch = getWatch(host);
  const value = host.value;
  if (!value || value === watch.last) return;
  const renewed = watch.last !== undefined && isEqual(value, watch.last);
  watch.renewed = renewed ? watch.renewed + 1 : 0;
  watch.last = value;
  if (watch.renewed >= 3)
    emitDiagnostic(
      host,
      'PROP-BIND-003',
      'value is a new object with the same content on every render.',
    );
}

/** Times one read of each own getter. */
function measureGetters(host: WarPropertyGrid): void {
  const [target] = getState(host).targets;
  const limit = host.diagnostics?.slowGetterMs ?? 16;
  if (!target) return;
  for (const key of Object.keys(target)) {
    if (!Object.getOwnPropertyDescriptor(target, key)?.get) continue;
    const start = performance.now();
    try {
      void (target as Record<string, unknown>)[key];
    } catch {
      continue;
    }
    if (performance.now() - start > limit)
      emitDiagnostic(host, 'PROP-BIND-004', `the getter "${key}" is slow.`, [
        key,
      ]);
  }
}

/** Looks for the known binding mistakes. */
export function handleInspection(context: GridContext): void {
  const { host } = context;
  if (host.controlled && !host.onValueChange)
    emitDiagnostic(
      host,
      'PROP-BIND-001',
      'controlled without onValueChange: edits only reach war-value-change.',
    );
  const [target] = getState(host).targets;
  if (host.updateStrategy === 'mutate' && target && Object.isFrozen(target))
    emitDiagnostic(
      host,
      'PROP-BIND-002',
      'mutate cannot write a frozen object.',
    );
  handleIdentity(host);
  measureGetters(host);
}

/** The list of what was found; `Escape` or its button closes it. */
export function renderOverlay(
  context: GridContext,
): TemplateResult | typeof nothing {
  const watch = getWatch(context.host);
  if (watch.dismissed || !watch.found.length) return nothing;
  const close = () => {
    watch.dismissed = true;
    context.host.requestUpdate();
  };
  return html`<div
    part="diagnostics"
    role="dialog"
    aria-label=${context.text('propertyGridDiagnostics')}
    tabindex="-1"
    @keydown=${(event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close();
    }}
  >
    <ul>
      ${watch.found.map((d) => html`<li>${d.code}: ${d.message}</li>`)}
    </ul>
    <button type="button" @click=${close}>
      ${context.text('propertyGridDismiss')}
    </button>
  </div>`;
}
