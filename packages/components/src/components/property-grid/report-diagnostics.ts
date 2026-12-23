/** Tells the diagnostics of a resolution pass, once, and shows them. */
import { html, nothing, type TemplateResult } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { getHostDescriptors, type Resolution } from './host-descriptors.js';
import type { WarPropertyDescriptorDiagnostic } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { GridContext } from './features/grid.js';

const PAGE = 50;
const LEVELS = { off: 0, error: 1, warning: 2, info: 3 };

interface Report {
  readonly resolution: Resolution;
  /** What operations added after the pass. */
  list: WarPropertyDescriptorDiagnostic[];
  page: number;
  dismissed: boolean;
}

const reports = new WeakMap<WarPropertyGrid, Report>();

function getShown(
  host: WarPropertyGrid,
  list: readonly WarPropertyDescriptorDiagnostic[],
): WarPropertyDescriptorDiagnostic[] {
  const level = LEVELS[host.diagnosticsLevel ?? 'warning'];
  return list.filter((one) => LEVELS[one.severity] <= level);
}

function emitDiagnostics(
  host: WarPropertyGrid,
  diagnostics: readonly WarPropertyDescriptorDiagnostic[],
): void {
  if (!diagnostics.length) return;
  for (const { code, message, path } of diagnostics)
    devWarn(host.localName, `${code} ${path}: ${message}`);
  queueMicrotask(() =>
    host.dispatchEvent(
      new CustomEvent('war-descriptor-diagnostics', {
        detail: { diagnostics },
        bubbles: true,
        composed: true,
      }),
    ),
  );
}

/** Reads the descriptors; `strictDescriptors` throws on the first error. */
export function handleResolution(host: WarPropertyGrid): Resolution {
  const resolution = getHostDescriptors(host);
  const shown = getShown(host, resolution.diagnostics);
  const error = host.strictDescriptors
    ? resolution.diagnostics.find((one) => one.severity === 'error')
    : undefined;
  if (reports.get(host)?.resolution !== resolution) {
    reports.set(host, { resolution, list: shown, page: 0, dismissed: false });
    emitDiagnostics(host, shown);
  }
  if (error) throw new Error(`${error.code} ${error.path}: ${error.message}`);
  return resolution;
}

/** A diagnostic of an operation, such as a patch of an unknown key. */
export function handleDiagnostic(
  host: WarPropertyGrid,
  diagnostic: WarPropertyDescriptorDiagnostic,
): void {
  handleResolution(host);
  const report = reports.get(host)!;
  if (!getShown(host, [diagnostic]).length) return;
  report.list = [...report.list, diagnostic];
  report.dismissed = false;
  emitDiagnostics(host, [diagnostic]);
  host.requestUpdate();
}

/** Arrow keys move along the list; Escape closes it. */
function handleKey(event: KeyboardEvent, close: () => void): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    return close();
  }
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!step) return;
  const list = (event.currentTarget as Element).querySelectorAll('li');
  const at = [...list].indexOf(event.target as HTMLLIElement);
  event.preventDefault();
  list[Math.max(0, Math.min(list.length - 1, at + step))]?.focus();
}

function renderPages(
  context: GridContext,
  report: Report,
  pages: number,
): TemplateResult | typeof nothing {
  if (pages < 2) return nothing;
  const turn = (step: number) => () => {
    report.page += step;
    context.host.requestUpdate();
  };
  return html`<span>${report.page + 1} / ${pages}</span>
    <button type="button" ?disabled=${!report.page} @click=${turn(-1)}>
      ${context.text('propertyGridPrevious')}
    </button>
    <button
      type="button"
      ?disabled=${report.page >= pages - 1}
      @click=${turn(1)}
    >
      ${context.text('propertyGridNext')}
    </button>`;
}

/** With `showDiagnosticsOverlay`, the same list the event carries. */
export function renderDiagnostics(
  context: GridContext,
): TemplateResult | typeof nothing {
  const report = reports.get(context.host);
  if (!context.host.showDiagnosticsOverlay) return nothing;
  if (!report?.list.length || report.dismissed) return nothing;
  const close = () => {
    report.dismissed = true;
    context.host.requestUpdate();
  };
  const pages = Math.ceil(report.list.length / PAGE);
  report.page = Math.min(report.page, pages - 1);
  const start = report.page * PAGE;
  return html`<div
    part="diagnostics"
    role="dialog"
    aria-label=${context.text('propertyGridDiagnostics')}
    @keydown=${(event: KeyboardEvent) => handleKey(event, close)}
  >
    <ul>
      ${report.list
        .slice(start, start + PAGE)
        .map(
          (one, i) =>
            html`<li tabindex=${i ? -1 : 0}>
              <strong>${one.code}</strong> ${one.severity} · ${one.path} ·
              ${one.source}: ${one.message} ${one.hint}
            </li>`,
        )}
    </ul>
    ${renderPages(context, report, pages)}
    <button type="button" @click=${close}>
      ${context.text('propertyGridDismiss')}
    </button>
  </div>`;
}
