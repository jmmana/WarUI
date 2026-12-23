import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridExportMenuItem, WarPivotGridPrintOptions } from './pivot-grid-state-types.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Computes exportMenuEntries for WarPivotGrid. */
export function getExportMenuEntries(host: PivotGridHost): WarPivotGridExportMenuItem[] {
  const all: WarPivotGridExportMenuItem[] = host.exportMenuItems ?? [
    'csv',
    'xlsx',
    'json',
    'pdf',
    'print',
  ];
  return all.filter(
    (f) =>
      (f !== 'csv' || host.enableCsvExport !== false) &&
      (f !== 'xlsx' || host.enableXlsxExport !== false),
  );
}

/** Executes openExportMenu for WarPivotGrid. */
export function openExportMenu(host: PivotGridHost): void {
  host.exportMenuOpen = true;
  host.requestUpdate();
  host.emit('export-menu-open', { items: host.exportMenuEntries });
}

/** Executes closeExportMenu for WarPivotGrid. */
export function closeExportMenu(host: PivotGridHost, focus = true): void {
  if (!host.exportMenuOpen) return;
  host.exportMenuOpen = false;
  host.requestUpdate();
  void host.updateComplete.then(() => {
    if (focus)
      host.shadowRoot
        ?.querySelector<HTMLElement>('[data-action="export-menu"]')
        ?.focus();
  });
}

/** Executes pickExport for WarPivotGrid. */
export function handlePickExport(host: PivotGridHost, f: WarPivotGridExportMenuItem): void {
  host.closeExportMenu(false);
  if (f === 'print') void host.print();
  else void host.exportAs(f).catch(() => undefined);
}

/** Executes renderExportMenu for WarPivotGrid. */
export function renderExportMenu(host: PivotGridHost): TemplateResult | typeof nothing {
  if (!host.showExportMenu && !host.showChartTypePicker) return nothing;
  return html`<div
    class="toolbar export-bar"
    part="export-bar"
    data-position=${host.exportMenuPosition ?? 'end'}
  >
    ${
      host.showExportMenu
        ? html`<div class="export-menu-wrap">
            <button
              type="button"
              data-action="export-menu"
              aria-haspopup="menu"
              aria-expanded=${String(host.exportMenuOpen)}
              @click=${() => (host.exportMenuOpen ? host.closeExportMenu() : host.openExportMenu())}
            >
              Export
            </button>
            ${
              host.exportMenuOpen
                ? html`<ul
                    class="export-menu context-menu"
                    role="menu"
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === 'Escape') {
                        e.stopPropagation();
                        host.closeExportMenu();
                      }
                    }}
                  >
                    ${host.exportMenuEntries.map((f) => html`<li role="none"><button type="button" role="menuitem" data-export=${f} @click=${() => host.pickExport(f)}>${f.toUpperCase()}</button></li>`)}
                  </ul>`
                : nothing
            }
          </div>`
        : nothing
    }
    ${host.showChartTypePicker ? host.renderFeature('chartPicker') : nothing}
  </div>`;
}

/** Executes print for WarPivotGrid. */
export async function handlePrint(host: PivotGridHost, options: WarPivotGridPrintOptions = {}): Promise<void> {
  const o = { ...host.printOptions, ...options };
  if (host.printing) return;
  const scrollTop =
    host.shadowRoot?.querySelector('.scroller')?.scrollTop ?? 0;
  const focused = host.activeInside();
  const detail = { options: o };
  if (!host.emit('before-print', detail, { cancelable: true })) return;
  const saved = { rv: host.rowVirtualization, cv: host.columnVirtualization };
  host.printing = true;
  host.rowVirtualization = false;
  host.columnVirtualization = false;
  host.setAttribute('data-printing', '');
  host.requestUpdate();
  await host.updateComplete;
  const { paint } = await import('./features/print.js');
  paint(
    host as unknown as WarPivotGrid,
    o,
    (tr) => host.drawnRows[host.liOf(tr)]?.path ?? [],
    (detail) => host.emit('print-truncated', detail),
  );
  if (o.showPreview && !host.previewing) {
    host.previewing = true;
    host.setAttribute('data-preview', '');
    host.emit('print-preview', { options: o });
    return;
  }
  host.previewing = false;
  host.removeAttribute('data-preview');
  try {
    const w = globalThis as { print?: () => void };
    w.print?.();
  } finally {
    host.endPrint(saved, scrollTop, focused);
  }
}

/** Executes confirmPrint for WarPivotGrid. */
export async function handleConfirmPrint(host: PivotGridHost): Promise<void> {
  if (!host.previewing) return;
  await host.print({ ...host.printOptions, showPreview: false });
}

/** Executes endPrint for WarPivotGrid. */
export function handleEndPrint(host: PivotGridHost, saved: { rv: boolean; cv: boolean }, scrollTop: number, focused: Element | null,): void {
  host.printing = false;
  host.removeAttribute('data-printing');
  host.rowVirtualization = saved.rv;
  host.columnVirtualization = saved.cv;
  host.requestUpdate();
  void host.updateComplete.then(() => {
    const sc = host.shadowRoot?.querySelector('.scroller');
    if (sc) sc.scrollTop = scrollTop;
    (focused as HTMLElement | null)?.focus?.();
    host.emit('after-print', {});
  });
}
