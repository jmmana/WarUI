import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { type GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { getFieldValue, formatText } from './combo-box-values.js';
import { ComboBoxVirtualMethods } from './combo-box-base-virtual-methods.js';

/** List header, footer, empty state and option groups. */
export abstract class ComboBoxGroupMethods extends ComboBoxVirtualMethods {
  protected readonly collapsed = new Set<string>();

  protected renderListStartBase(): unknown {
    const count = this.matchCount;
    return html`<slot name="header"></slot>${
        this.headerTemplate
          ? html`<div part="list-header" role="presentation">
              ${this.headerTemplate(count)}
            </div>`
          : nothing
      }${
        this.columns
          ? html`<div part="columns" role="presentation">
              ${this.columns.map(
                (c) =>
                  html`<span
                    style=${styleMap({ flex: c.width ? `0 0 ${c.width}` : '1' })}
                    >${c.header}</span
                  >`,
              )}
            </div>`
          : nothing
      }`;
  }

  protected override renderListEnd(): unknown {
    return html`${
        this.footerTemplate
          ? html`<div part="list-footer" role="presentation">
              ${this.footerTemplate(this.matchCount)}
            </div>`
          : nothing
      }<slot name="footer"></slot>`;
  }

  protected override renderEmpty(): unknown {
    return (
      this.emptyTemplate?.(this.inputValue) ??
      html`<slot name="empty">${this.noResultsText}</slot>`
    );
  }

  protected override renderGroupHeader(header: GroupHeaderRow): unknown {
    const label = String(header.label);
    const members = this.groupMembers(label);
    const content = this.groupTemplate?.(label, members.length) ?? header.label;
    if (!this.collapsibleGroups && !this.selectableGroups) return content;
    const closed = this.collapsed.has(label);
    return html`${
      this.collapsibleGroups
        ? html`<button
            part="group-toggle"
            type="button"
            tabindex="-1"
            aria-expanded=${String(!closed)}
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${() => {
              if (closed) this.collapsed.delete(label);
              else this.collapsed.add(label);
              this.requestUpdate();
            }}
          >
            ${closed ? '▸' : '▾'}
          </button>`
        : nothing
    }<span>${content}</span>${
      this.selectableGroups && this.multiple
        ? html`<button
            part="group-select"
            type="button"
            tabindex="-1"
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${() => {
              const values = members
                .filter((o) => !o.disabled)
                .map((o) => this.optionModel.committedOf(o));
              if (values.every((v) => this.multi?.has(v)))
                this.multi?.setValue(
                  this.selectedValues.filter((v) => !values.includes(v)),
                );
              else this.multi?.selectMany(values);
            }}
          >
            ${this.t('toggleGroup')}
          </button>`
        : nothing
    }`;
  }

  protected groupMembers(group: string): OptionItem<unknown>[] {
    const by = this.groupBy;
    return this.optionModel.options.filter(
      (o) =>
        formatText(
          (typeof by === 'function'
            ? by(o.item)
            : Array.isArray(by)
              ? by.map((f: string) => formatText(getFieldValue(o.item, f))).join(' › ')
              : getFieldValue(o.item, by as string | undefined)) ?? 'Other',
        ) === group,
    );
  }

  protected override renderGroups(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const groups = super.renderGroups(results, active);
    if (!this.collapsed.size) return groups;
    void this.updateComplete.then(() => {
      for (const group of this.renderRoot.querySelectorAll('[part=group]')) {
        const closed = !!group.querySelector(
          '[part=group-toggle][aria-expanded=false]',
        );
        for (const row of group.querySelectorAll<HTMLElement>('[role=option]'))
          row.hidden = closed;
      }
    });
    return groups;
  }
}
