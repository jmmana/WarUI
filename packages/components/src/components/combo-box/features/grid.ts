/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
type Row = Record<string, any>;
const text = (value: unknown): string => String(value);
const field = (item: unknown, name: string | undefined): unknown =>
  name && item && typeof item === 'object'
    ? (item as Record<string, unknown>)[name]
    : undefined;
export function render(host: Host, 
    results: any, 
    active: any) {
  const columns = host.columns ?? [];
  return results.map((option: Row) => {
    const isActive = active?.id === option.id;
    const rowId = host.optionDomId(option);
    return html`<div
      part=${isActive ? 'option option-active' : 'option'}
      role="row"
      id=${rowId}
      aria-selected=${String(host.isSelected(option))}
      aria-disabled=${option.disabled ? 'true' : nothing}
      @mousedown=${(e: Event) => e.preventDefault()}
      @mousemove=${() => {
        if (!isActive && !option.disabled) {
          host.tracker.setActiveIndex(results.indexOf(option));
          host.requestUpdate();
        }
      }}
    >
      ${columns.map(
        (c: Row, i: number) =>
          html`<span
            part=${isActive && i === host.activeCell ? 'cell cell-active' : 'cell'}
            role="gridcell"
            id="${rowId}-c${i}"
            @click=${() => {
              host.activeCell = i;
              if (c.action) host.activateCell(option, c);
              else host.choose(option);
            }}
            >${
              host.renderCell?.(option.item, c) ??
              (c.action ? c.header : text(field(option.item, c.field) ?? ''))
            }</span
          >`,
      )}
    </div>`;
  });
}
