/** Toolbar slot and filter chips of the data view; loaded only by a list that shows them. */
import { nothing, html } from 'lit';
import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewTemplateResult } from './types.js';

/** The toolbar slot with arrow keys across its controls. */
export function renderToolbar(
  host: DataViewHost,
  position: 'top' | 'bottom',
): WarDataViewTemplateResult | typeof nothing {
  const template = host.slots?.toolbar;
  if (!template || host.toolbarPosition !== position) return nothing;
  const content = host.safeTemplate(() => template(host.toolbarContext));
  const controls = (root: HTMLElement): HTMLElement[] =>
    [
      ...root.querySelectorAll<HTMLElement>(
        'button, input, select, textarea, [tabindex]',
      ),
    ].filter((node) => !node.hasAttribute('disabled'));
  const rove = (root: HTMLElement, active?: HTMLElement): void =>
    controls(root).forEach((node, index, all) =>
      node.setAttribute(
        'tabindex',
        (active ? node === active : index === 0) || all.length === 1
          ? '0'
          : '-1',
      ),
    );
  return html`<div
    role="toolbar"
    aria-label="Toolbar"
    aria-orientation="horizontal"
    part="toolbar"
    @focusin=${(event: FocusEvent) =>
      rove(event.currentTarget as HTMLElement, event.target as HTMLElement)}
    @keydown=${(event: KeyboardEvent) => {
      const key = event.key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft') return;
      const root = event.currentTarget as HTMLElement;
      const all = controls(root);
      const at = all.indexOf(event.target as HTMLElement);
      if (at < 0) return;
      if ((event.target as HTMLElement).tagName === 'INPUT') return;
      event.preventDefault();
      all[
        (at + (key === 'ArrowRight' ? 1 : all.length - 1)) % all.length
      ]!.focus();
    }}
  >
    ${content}
  </div>`;
}
/** One chip per active filter, and Clear all. */
export function renderChips(
  host: DataViewHost,
): WarDataViewTemplateResult | typeof nothing {
  const filters = host.getActiveFilters();
  if (!host.showFilterChips && !host.showClearAll) return nothing;
  return html`<div part="chips" role="group" aria-label="Active filters">
    ${
      host.showFilterChips
        ? filters.map(
            (f) =>
              html`<span part="chip" data-kind=${f.kind}
                >${f.label}
                <button
                  type="button"
                  part="chip-remove"
                  aria-label=${`Remove filter ${f.label}`}
                  @click=${() => host.removeFilter(f.id, 'user')}
                >
                  ×
                </button></span
              >`,
          )
        : nothing
    }
    ${
      host.showClearAll
        ? html`<button
            type="button"
            part="clear-all"
            ?disabled=${!filters.length && !host.sortDescriptors.length}
            @click=${() => host.clearAll()}
          >
            Clear all
          </button>`
        : nothing
    }
  </div>`;
}
