import { type TemplateResult, html, nothing } from 'lit';
import { shown, entry, entries } from './list-box-entries.js';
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
    const height = getListBoxHost(this).visibleRows
      ? `--war-list-box-height:calc(${getListBoxHost(this).visibleRows} * var(--_row) + 0.6rem)`
      : getListBoxHost(this).height
        ? `--war-list-box-height:${getListBoxHost(this).height}`
        : '';
    let body: unknown;
    const row = (entry: WarListBoxEntry) =>
      getListBoxHost(this).renderOption(entry, positions.get(entry.value) ?? 0, total, colors);
    if (getListBoxHost(this).virtual) {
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
      body = html`<li
          role="presentation"
          style=${`block-size:${start * getListBoxHost(this).itemHeight}px`}
        ></li>
        ${repeat(shown.slice(start, end), (e) => e.value, row)}
        <li
          role="presentation"
          style=${`block-size:${(shown.length - end) * getListBoxHost(this).itemHeight}px`}
        ></li>`;
    } else if (getListBoxHost(this).groupField || getListBoxHost(this).pinned?.length || getListBoxHost(this).recent) {
      const groups = new Map<string, WarListBoxEntry[]>();
      for (const entry of shown) {
        const name = getListBoxHost(this).groupOf(entry);
        groups.set(name, [...(groups.get(name) ?? []), entry]);
      }
      body = repeat(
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
    } else body = repeat(shown, (e) => e.value, row);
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
      @paste=${(e: ClipboardEvent) => {
        if (!getListBoxHost(this).clipboard) return;
        e.preventDefault();
        getListBoxHost(this).pasteSelection(e.clipboardData?.getData('text') ?? '');
      }}
      @dragover=${(e: DragEvent) => {
        if (getListBoxHost(this).dragGroup || getListBoxHost(this).reorderable) e.preventDefault();
      }}
      @drop=${(e: DragEvent) => getListBoxHost(this).onDrop(e, null)}
    >
      ${body}
    </ul>`;
  }

  protected button(label: string, run: () => unknown, pressed?: boolean,): TemplateResult { return button(getListBoxHost(this), label, run, pressed); }

  protected renderTools(): TemplateResult { return renderTools(getListBoxHost(this)); }

  protected renderFooter(): TemplateResult { return renderFooter(getListBoxHost(this)); }

  override render(): TemplateResult { return render(getListBoxHost(this)); }
}
