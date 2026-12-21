/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
/** Lists the allowed page sizes: the configured options plus the current size, valid and sorted. */
function computeSizeOptions(host: Host): number[] {
  return [...new Set([...host.pageSizeOptions, host.pageSize])]
    .filter(
      (size) =>
        Number.isInteger(size) &&
        size > 0 &&
        size <= (host.maxPageSize ?? Infinity),
    )
    .sort((a, b) => a - b);
}

/** Renders the page sizes as a group of toggle buttons. */
function renderSizeButtons(host: Host, options: number[]) {
  return html`<slot name="size-selector"
      ><span
        part="size"
        role="group"
        aria-label=${host.pageSizeLabel ?? host.text('paginationPageSize')}
        >${options.map(
          (size) =>
            html`<button
              type="button"
              aria-pressed=${String(
                !host.allSelected && size === host.pageSize,
              )}
              ?disabled=${host.disabled || host.loading}
              @click=${() =>
                host.setPageSize(
                  size,
                  host.pageSizeStrategy,
                  'size-selector',
                )}
            >
              ${host.formatPageSizeOption?.(size) ?? host.number(size)}
            </button>`,
        )}</span
      ></slot
    >`;
}

/** Renders the page-size selector as buttons or a select. */
export function render(host: Host) {
  const options = computeSizeOptions(host);
  const all =
    host.showAllOption &&
    (host.totalItems ?? 0) > 0 &&
    host.totalItems! <= (host.allOptionMaxItems ?? Infinity);
  if (host.sizeSelectorStyle === 'buttons') return renderSizeButtons(host, options);
  return html`<slot name="size-selector"
    ><label part="size"
      ><span>${host.pageSizeLabel ?? host.text('paginationPageSize')}</span
      ><select
        ?disabled=${host.disabled || host.loading}
        @change=${(event: Event) => {
          const select = event.target as HTMLSelectElement;
          const value = select.value;
          host.setPageSize(
            value === 'all' ? 'all' : Number(value),
            host.pageSizeStrategy,
            'size-selector',
          );
          // A cancelled change must not stay selected.
          select.value = host.allSelected ? 'all' : String(host.pageSize);
        }}
      >
        ${options.map(
          (size) =>
            html`<option
              value=${size}
              .selected=${!host.allSelected && size === host.pageSize}
            >
              ${host.formatPageSizeOption?.(size) ?? host.number(size)}
            </option>`,
        )}
        ${
          all
            ? html`<option value="all" .selected=${host.allSelected}>
                ${host.allOptionLabel ?? host.text('paginationAll')}
              </option>`
            : nothing
        }
      </select></label
    ></slot
  >`;
}
