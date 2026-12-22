import { html, nothing, type TemplateResult } from 'lit';
import {
  isColumnMenuEnabled,
  isColumnMenuSuppressed,
} from './tree-menu-state.js';
import type { WarTreeGrid } from './war-tree-grid.js';

/** What the header button needs from the menu behind it. */
export interface ColumnMenuOpener {
  readonly open: { column?: boolean; columnId: string } | undefined;
  close(): void;
  showColumn(
    columnId: string,
    point: undefined,
    anchor: HTMLElement,
  ): Promise<boolean>;
}

/** Renders the header button that opens the column options menu. */
export function renderColumnMenuButton(
  grid: WarTreeGrid,
  menu: ColumnMenuOpener,
  columnId: string,
  label: string,
): TemplateResult | typeof nothing {
  if (!isColumnMenuEnabled(grid) || isColumnMenuSuppressed(grid, columnId))
    return nothing;
  const open = menu.open?.column && menu.open.columnId === columnId;
  const message = grid.intl.getMessage('columnMenu.label');
  const text =
    message && message !== 'columnMenu.label'
      ? message
      : '{label} column options';
  return html`<button
    type="button"
    class="menu-btn col-menu-btn"
    data-col-menu=${columnId}
    aria-haspopup="menu"
    aria-expanded=${String(!!open)}
    aria-label=${text.replace('{label}', label)}
    @click=${(e: Event) => {
      e.stopPropagation();
      if (open) menu.close();
      else
        void menu.showColumn(
          columnId,
          undefined,
          e.currentTarget as HTMLElement,
        );
    }}
  >
    ⋮
  </button>`;
}
