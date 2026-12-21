import { type TemplateResult, html, nothing } from 'lit';
import './list-box-entries.js';
import { colorScale } from '@warlockcode/warui-themes';
import { type WarListBoxEntry } from './list-box-model.js';
import { repeat } from 'lit/directives/repeat.js';
import { button, renderTools, renderFooter } from './list-box-render-chrome.js';
import { getListBoxHost } from './list-box-host.js';
import { render } from './list-box-render.js';
import { ListBoxBaseBehavior3 } from './list-box-base-behavior-3.js';

/** Behavior group 4 of the list-box. */
export class ListBoxBaseBehavior4 extends ListBoxBaseBehavior3 {
  protected renderList(): TemplateResult {
    const shown = getListBoxHost(this).shown;
    const options = shown.filter((e) => !e.separator);
    const total = getListBoxHost(this).totalCount ?? options.length;
    const colors = getListBoxHost(this).palette ? colorScale(getListBoxHost(this).palette as Exclude<import("./list-box-types.js").WarListBoxPalette, "">, 5) : [];
    const positions = new Map(options.map((e, i) => [e.value, i + 1]));
    const height = this.computeListHeight();
    const row = (entry: WarListBoxEntry) =>
      getListBoxHost(this).renderOption(entry, positions.get(entry.value) ?? 0, total, colors);
    const body = this.renderRows(shown, row);
    const active = getListBoxHost(this).entry(getListBoxHost(this).activeValue);
    const role =
      getListBoxHost(this).mode === 'menu'
        ? 'menu'
        : getListBoxHost(this).mode === 'navigate'
          ? nothing
          : 'listbox';
    return html`<ul
      class=${getListBoxHost(this).virtual ? 'list virtual' : 'list'}
      part="list"
      role=${role}
      tabindex=${getListBoxHost(this).disabled || getListBoxHost(this).disabledByForm ? -1 : 0}
      style=${`${height};--item-height:${getListBoxHost(this).itemHeight}px`}
      aria-labelledby=${this.getAttribute('aria-label') ? nothing : 'label'}
      aria-label=${this.getAttribute('aria-label') ?? nothing}
      aria-describedby="description"
      aria-multiselectable=${
        getListBoxHost(this).mode === 'select' && getListBoxHost(this).multiple ? 'true' : nothing
      }
      aria-readonly=${getListBoxHost(this).readOnly ? 'true' : nothing}
      aria-disabled=${getListBoxHost(this).disabled ? 'true' : nothing}
      aria-required=${getListBoxHost(this).required ? 'true' : nothing}
      aria-invalid=${getListBoxHost(this).showInvalid ? 'true' : nothing}
      aria-busy=${String(getListBoxHost(this).busy)}
      aria-activedescendant=${
        active ? `${getListBoxHost(this).uid}-${CSS.escape(active.value)}` : nothing
      }
      @focus=${() => getListBoxHost(this).onFocus()}
      @keydown=${(e: KeyboardEvent) => getListBoxHost(this).onKeyDown(e)}
      @scroll=${(e: Event) => getListBoxHost(this).onScroll(e)}
      @paste=${(e: ClipboardEvent) => this.handleListPaste(e)}
      @dragover=${(e: DragEvent) => this.handleListDragOver(e)}
      @drop=${(e: DragEvent) => getListBoxHost(this).onDrop(e, null)}
    >
      ${body}
    </ul>`;
  }

  /** Pastes clipboard text into the selection when the clipboard is enabled. */
  private handleListPaste(event: ClipboardEvent): void {
    if (!getListBoxHost(this).clipboard) return;
    event.preventDefault();
    getListBoxHost(this).pasteSelection(event.clipboardData?.getData('text') ?? '');
  }

  /** Allows dropping on the list when it accepts drags or can reorder. */
  private handleListDragOver(event: DragEvent): void {
    if (getListBoxHost(this).dragGroup || getListBoxHost(this).reorderable) event.preventDefault();
  }

  /** Computes the CSS variable that sets the list height from the visible rows or the height property. */
  private computeListHeight(): string {
    return getListBoxHost(this).visibleRows
      ? `--war-list-box-height:calc(${getListBoxHost(this).visibleRows} * var(--_row) + 0.6rem)`
      : getListBoxHost(this).height
        ? `--war-list-box-height:${getListBoxHost(this).height}`
        : '';
  }

  /** Renders the rows windowed, grouped or flat, depending on the list settings. */
  private renderRows(shown: WarListBoxEntry[], row: (entry: WarListBoxEntry) => unknown): unknown {
    if (getListBoxHost(this).virtual) return this.renderVirtualRows(shown, row);
    if (getListBoxHost(this).groupField || getListBoxHost(this).pinned?.length || getListBoxHost(this).recent)
      return this.renderGroupedRows(shown, row);
    return repeat(shown, (e) => e.value, row);
  }

  /** Renders only the rows in view, padded by spacer items above and below. */
  private renderVirtualRows(shown: WarListBoxEntry[], row: (entry: WarListBoxEntry) => unknown): unknown {
      const view =
        this.renderRoot?.querySelector<HTMLElement>('.list')?.clientHeight ||
        288;
      const start = Math.max(
        0,
        Math.floor(getListBoxHost(this).scrollTopValue / getListBoxHost(this).itemHeight) - getListBoxHost(this).buffer,
      );
      const end = Math.min(
        shown.length,
        start + Math.ceil(view / getListBoxHost(this).itemHeight) + getListBoxHost(this).buffer * 2,
      );
    return html`<li
          role="presentation"
          style=${`block-size:${start * getListBoxHost(this).itemHeight}px`}
        ></li>
        ${repeat(shown.slice(start, end), (e) => e.value, row)}
        <li
          role="presentation"
          style=${`block-size:${(shown.length - end) * getListBoxHost(this).itemHeight}px`}
        ></li>`;
  }

  /** Renders the rows under a collapsible heading per group. */
  private renderGroupedRows(shown: WarListBoxEntry[], row: (entry: WarListBoxEntry) => unknown): unknown {
      const groups = new Map<string, WarListBoxEntry[]>();
      for (const entry of shown) {
        const name = getListBoxHost(this).groupOf(entry);
        groups.set(name, [...(groups.get(name) ?? []), entry]);
      }
    return repeat(
        [...groups],
        ([name]) => name,
        ([name, entries], index) =>
          html`<li role="presentation">
            ${
              name
                ? html`<div
                    class="group"
                    part="group"
                    id=${`${getListBoxHost(this).uid}-g${index}`}
                    aria-hidden="true"
                    @click=${() => getListBoxHost(this).toggleGroup(name)}
                  >
                    ${getListBoxHost(this).collapsed.has(name) ? '▸' : '▾'}
                    ${
                      getListBoxHost(this).groupTemplate
                        ? getListBoxHost(this).groupTemplate!(name, entries.length)
                        : name
                    }
                  </div>`
                : nothing
            }
            <ul
              role="group"
              aria-label=${name || nothing}
              style="list-style:none;margin:0;padding:0"
            >
              ${
                getListBoxHost(this).collapsed.has(name)
                  ? nothing
                  : repeat(entries, (e) => e.value, row)
              }
            </ul>
          </li>`,
      );
  }

  protected button(label: string, run: () => unknown, pressed?: boolean,): TemplateResult { return button(getListBoxHost(this), label, run, pressed); }

  protected renderTools(): TemplateResult { return renderTools(getListBoxHost(this)); }

  protected renderFooter(): TemplateResult { return renderFooter(getListBoxHost(this)); }

  override render(): TemplateResult { return render(getListBoxHost(this)); }
}
