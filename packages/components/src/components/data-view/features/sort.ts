import type { WarDataView } from "../war-data-view.js";
import { html, nothing } from 'lit';
import type { WarDataViewSortDescriptor, WarDataViewTemplateResult } from '../types.js';

/** The move-up / move-down / remove buttons of one sort level. */
function sortLevelControls(host: WarDataView, index: number, count: number): WarDataViewTemplateResult {
  return html`<button
      type="button"
      part="sort-level-up"
      aria-label=${`Move level ${index + 1} up`}
      ?disabled=${index === 0}
      @click=${() => host.moveSortLevel(index, index - 1, 'user')}
    >
      ▲
    </button>
    <button
      type="button"
      part="sort-level-down"
      aria-label=${`Move level ${index + 1} down`}
      ?disabled=${index === count - 1}
      @click=${() => host.moveSortLevel(index, index + 1, 'user')}
    >
      ▼
    </button>
    <button
      type="button"
      part="sort-level-remove"
      aria-label=${`Remove level ${index + 1}`}
      @click=${() => host.removeSortLevel(index, 'user')}
    >
      ✕
    </button>`;
}

/** One sort level row: field select, direction toggle and controls. */
function sortLevelRow(host: WarDataView, level: WarDataViewSortDescriptor, index: number, levels: WarDataViewSortDescriptor[]): WarDataViewTemplateResult {
  const name = host.sortOptions.find((o) => o.field === level.field)?.label ?? level.field;
  return html`<li
    part="sort-level"
    aria-label=${`Sort level ${index + 1} of ${levels.length}: ${name}, ${level.direction === 'desc' ? 'descending' : 'ascending'}`}
  >
    <select
      part="sort-level-field"
      aria-label=${`Field for level ${index + 1}`}
      @change=${applyMultiSortPanelForMultiSortPanel(host, index, level)}
    >
      ${applyMultiSortPanel(host, level, levels)}
    </select>
    <button
      type="button"
      part="sort-level-direction"
      aria-label=${level.direction === 'desc' ? 'Sort ascending' : 'Sort descending'}
      @click=${applyMultiSortPanelOfMultiSortPanelEarly(host, index, level)}
    >
      ${level.direction === 'desc' ? '↓' : '↑'}
    </button>
    ${sortLevelControls(host, index, levels.length)}
  </li>`;
}

export function multiSortPanel(host: WarDataView): WarDataViewTemplateResult {
  const levels = host.sortDescriptors;
  const atMax = levels.length >= Math.max(1, host.maxSortLevels);
  return html`<ol part="sort-levels" aria-label="Sort levels">
    ${levels.map((level, index) => sortLevelRow(host, level, index, levels))}
    <li part="sort-level-actions">
      <button
        type="button"
        part="sort-add-level"
        ?disabled=${atMax || levels.length >= host.sortOptions.length}
        @click=${() => host.addSortLevel(undefined, 'asc', 'user')}
      >
        Add level
      </button>
      ${atMax ? html`<span part="sort-level-hint">Maximum levels reached</span>` : nothing}
      <button
        type="button"
        part="sort-reset"
        ?disabled=${!levels.length}
        @click=${() => host.setSort(null, 'user')}
      >
        Reset
      </button>
    </li>
  </ol>`;
}

/** Applies multi sort panel of multi sort panel early for multiSortPanel. */
function applyMultiSortPanelOfMultiSortPanelEarly(host: WarDataView, index: number, level: WarDataViewSortDescriptor): any {
  return () => {
    const next = host.getSort();
    next[index] = {
      ...level,
      direction: level.direction === 'desc' ? 'asc' : 'desc',
    };
    host.setSort(next, 'user');
  };
}

/** Applies multi sort panel for multi sort panel for multiSortPanel. */
function applyMultiSortPanelForMultiSortPanel(host: WarDataView, index: number, level: WarDataViewSortDescriptor): any {
  return (event: Event) => {
    const next = host.getSort();
    next[index] = {
      ...level,
      field: (event.target as HTMLSelectElement).value,
    };
    host.setSort(next, 'user');
  };
}

/** Applies multi sort panel for multiSortPanel. */
function applyMultiSortPanel(host: WarDataView, level: WarDataViewSortDescriptor, levels: WarDataViewSortDescriptor[]): any {
  return host.sortOptions.map(
    (o) => html`<option
                  value=${o.field}
                  ?selected=${o.field === level.field}
                  ?disabled=${o.field !== level.field &&
      levels.some((l) => l.field === o.field)}
                >
                  ${o.label ?? o.field}
                </option>`
  );
}

export function render(host: WarDataView): WarDataViewTemplateResult | typeof nothing {
  if (!host.sortOptions.length) return nothing;
  const current = host.sortDescriptors[0];
  const options: { field: string | null; label: string }[] = [
    ...(host.showUnsorted ? [{ field: null, label: 'Unsorted' }] : []),
    ...host.sortOptions.map((o) => ({
      field: o.field,
      label: o.label ?? o.field,
    })),
  ];
  const { move, choose } = computeChoose(host, current);
  return html`<div part="sort" role="group" aria-label="Sort">
    <button
      type="button"
      part="sort-button"
      ?disabled=${host.mode === 'server' && host.serverCapabilities.sort === false}
      title=${host.mode === 'server' && host.serverCapabilities.sort === false ? 'The server does not support sorting' : ''}
      aria-haspopup="listbox"
      aria-expanded=${String(host.sortMenuOpen)}
      @click=${() => {
        host.sortMenuOpen = !host.sortMenuOpen;
        if (host.sortMenuOpen)
          void host.updateComplete.then(() =>
            host.renderRoot
              .querySelector<HTMLElement>(
                '[part="sort-option"][aria-selected="true"], [part="sort-option"]',
              )
              ?.focus(),
          );
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'ArrowDown' && !host.sortMenuOpen) {
          event.preventDefault();
          (event.currentTarget as HTMLElement).click();
        }
      }}
    >
      ${host.sortLabel()}
    </button>
    ${
      applyRenderOfRenderMain(host, current)
    }
    ${
      applyRenderOfRenderLate(host, move, options, current, choose)
    }
  </div>`;
}

/** Applies render of render main for render. */
function applyRenderOfRenderMain(host: WarDataView, current: WarDataViewSortDescriptor | undefined): any {
  return host.showSortDirection
    ? html`<button
            type="button"
            part="sort-direction"
            aria-pressed=${String(current?.direction === 'desc')}
            aria-label=${current?.direction === 'desc' ? 'Sort ascending' : 'Sort descending'}
            ?disabled=${!current}
            @click=${() => current &&
        host.setSort(
          {
            field: current.field,
            direction: current.direction === 'desc' ? 'asc' : 'desc',
          },
          'user'
        )}
          >
            ${current?.direction === 'desc' ? '↓' : '↑'}
          </button>`
    : nothing;
}

/** Applies render of render late for render. */
function applyRenderOfRenderLate(host: WarDataView, move: (event: KeyboardEvent) => void, options: { field: string | null; label: string; }[], current: WarDataViewSortDescriptor | undefined, choose: (field: string | null) => void): any {
  return host.sortMenuOpen && host.multiSort
    ? multiSortPanel(host)
    : host.sortMenuOpen
      ? html`<div
              role="listbox"
              part="sort-list"
              aria-label="Sort by"
              @keydown=${move}
            >
              ${options.map(
        (option) => html`<div
                    role="option"
                    part="sort-option"
                    tabindex="-1"
                    aria-selected=${String((current?.field ?? null) === option.field)}
                    @click=${() => choose(option.field)}
                  >
                    ${option.label}
                  </div>`
      )}
            </div>`
      : nothing;
}

/** Computes choose for render. */
function computeChoose(host: WarDataView, current: WarDataViewSortDescriptor | undefined) {
  const choose = (field: string | null): void => {
    const option = host.sortOptions.find((o) => o.field === field);
    host.setSort(
      field === null
        ? null
        : {
          field,
          direction: current?.field === field
            ? current.direction
            : (option?.defaultDirection ?? 'asc'),
        },
      'user'
    );
    host.sortMenuOpen = false;
    void host.updateComplete.then(() => host.renderRoot
      .querySelector<HTMLElement>('[part="sort-button"]')
      ?.focus()
    );
  };
  const move = (event: KeyboardEvent): void => {
    const items = [
      ...host.renderRoot.querySelectorAll<HTMLElement>(
        '[part="sort-option"]'
      ),
    ];
    const at = items.indexOf(event.target as HTMLElement);
    if (event.key === 'ArrowDown')
      items[Math.min(items.length - 1, at + 1)]?.focus();
    else if (event.key === 'ArrowUp') items[Math.max(0, at - 1)]?.focus();
    else if (event.key === 'Escape') {
      host.sortMenuOpen = false;
      void host.updateComplete.then(() => host.renderRoot
        .querySelector<HTMLElement>('[part="sort-button"]')
        ?.focus()
      );
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      (event.target as HTMLElement).click();
    } else return;
    event.preventDefault();
  };
  return { move, choose };
}
