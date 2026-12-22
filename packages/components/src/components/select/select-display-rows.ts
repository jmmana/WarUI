import { type Item, str, isRecord, read } from './select-model.js';
import { nothing, html } from 'lit';
import type { WarSelectOptionAction, WarSelectGroupContext } from './select-display.js';
import { SelectDisplayProperties } from './select-display-properties.js';

const initials = (label: string): string =>
  label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => [...word][0]!.toLocaleUpperCase())
    .join('');

const tone = (value: unknown): number =>
  [...str(value)].reduce((sum, char) => sum + char.codePointAt(0)!, 0) % 4;

/** Group collapsing, option labels and row actions of the select display. */
export abstract class SelectDisplayRows extends SelectDisplayProperties {
  protected fitKey = '';


  protected get collapsed(): ReadonlySet<string> {
    if (this.collapsedGroups) return new Set(this.collapsedGroups);
    return (this.closedGroups ??= new Set(this.defaultCollapsedGroups));
  }


  protected isCollapsed(group: string): boolean {
    // A search shows its matches wherever they are.
    return (
      this.collapsibleGroups &&
      Boolean(group) &&
      !this.appliedQuery &&
      this.collapsed.has(group)
    );
  }


  /** Opens or closes a group by its label. */
  toggleGroup(group: string, expanded = this.collapsed.has(group)): void {
    const next = new Set(this.collapsed);
    if (expanded) next.delete(group);
    else next.add(group);
    if (!this.collapsedGroups) this.closedGroups = next;
    this.emit('group-toggle', {
      group,
      expanded,
      collapsedGroups: [...next],
    });
  }


  protected override reachable(item: Item): boolean {
    return !this.isCollapsed(item.group) && super.reachable(item);
  }


  protected override apply(open: boolean): void {
    const was = this.shown;
    if (open && !was && this.expandGroupOfSelected) {
      const next = new Set(this.collapsed);
      const value = this.getValue();
      const values = this.multiple ? (value as unknown[]) : [value];
      for (const entry of values) next.delete(this.itemOf(entry)?.group ?? '');
      if (!this.collapsedGroups) this.closedGroups = next;
    }
    super.apply(open);
  }


  /** Ctrl or Cmd with the arrows jumps between groups. */
  protected override groupKey(event: KeyboardEvent): boolean {
    const { key } = event;
    const item = this.view[this.active];
    if (
      this.collapsibleGroups &&
      item?.group &&
      !this.searching &&
      (key === 'ArrowLeft' || key === 'ArrowRight')
    ) {
      this.toggleGroup(item.group, key === 'ArrowRight');
      return true;
    }
    if (event.altKey && this.optionActions.length && item) {
      const action = this.optionActions.find(
        (entry) => entry.shortcut?.toLowerCase() === key.toLowerCase(),
      );
      if (action) {
        this.runOptionAction(action, item);
        return true;
      }
    }
    if (!(event.ctrlKey || event.metaKey)) return false;
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return false;
    const step = key === 'ArrowDown' ? 1 : -1;
    for (let i = this.active + step; this.view[i]; i += step) {
      const group = this.view[i]!.group;
      if (group === item?.group || !this.reachable(this.view[i]!)) continue;
      this.active = this.view.findIndex(
        (entry) => entry.group === group && this.reachable(entry),
      );
      break;
    }
    return true;
  }


  protected groupContext(group: string): WarSelectGroupContext {
    const members = this.items.filter((item) => item.group === group);
    return {
      label: group,
      key: group,
      options: members.map((item) => item.option),
      count: this.view.filter((item) => item.group === group).length,
      selected: members.filter((item) => this.chosen(item.value)).length,
      expanded: !this.isCollapsed(group),
    };
  }


  protected groupCount(context: WarSelectGroupContext) {
    const mode = this.groupCountMode;
    if (mode === 'none') return nothing;
    const total = context.options.length;
    const text =
      mode === 'total'
        ? str(total)
        : mode === 'selected'
          ? str(context.selected)
          : `${context.selected}/${total}`;
    return html`<span part="group-count">${text}</span>`;
  }


  protected avatar(item: Item) {
    if (!this.optionAvatar) return nothing;
    const src = isRecord(item.option)
      ? read(item.option, this.optionAvatar, 0)
      : undefined;
    const fallback =
      this.avatarFallback === 'initials' ? initials(item.label) : '';
    if (!src && !fallback) return nothing;
    return html`<span
      part="avatar"
      data-tone=${tone(item.value)}
      aria-hidden="true"
      ><span>${fallback}</span>${
        src
          ? html`<img
              src=${str(src)}
              alt=""
              loading="lazy"
              @error=${(event: Event) =>
                ((event.target as HTMLImageElement).hidden = true)}
              @load=${(event: Event) => {
                const image = event.target as HTMLImageElement;
                image.hidden = false;
                (image.previousElementSibling as HTMLElement).hidden = true;
              }}
            />`
          : nothing
      }</span
    >`;
  }


  protected override renderLabel(item: Item) {
    if (item.action || this.renderOption) return super.renderLabel(item);
    return html`${this.avatar(item)}${super.renderLabel(item)}`;
  }


  protected override textFor(item: Item): string {
    if (!this.optionText || !isRecord(item.option)) return item.label;
    return str(read(item.option, this.optionText, 0) ?? item.label);
  }


  protected runOptionAction(action: WarSelectOptionAction, item: Item): void {
    this.emit('option-action', {
      action: action.id,
      value: item.value,
      option: item.option,
    });
  }


  protected override renderRowActions(item: Item): unknown {
    if (!this.isOption(item)) return nothing;
    return [
      super.renderRowActions(item),
      this.optionActions.map((action) =>
        this.rowButton('option-action', action.label, action.icon, () =>
          this.runOptionAction(action, item),
        ),
      ),
    ];
  }


  /** Renders the custom placeholder when a renderer is given. */
  protected override renderEmptyValue(): unknown {
    return this.renderPlaceholder
      ? html`<span part="placeholder">${this.renderPlaceholder()}</span>`
      : super.renderEmptyValue();
  }


  protected override renderMessage(status: string, busy: boolean): unknown {
    if (busy && (this.pending || this.loading)) {
      if (this.renderLoading) return this.renderLoading();
      if (this.skeletonRows > 0)
        return [
          html`<span class="announce">${status}</span>`,
          Array.from(
            { length: this.skeletonRows },
            () => html`<div class="skeleton" aria-hidden="true"></div>`,
          ),
        ];
    }
    if (this.loadFailed && !busy && this.renderError)
      return this.renderError(() => this.retryLoad());
    return super.renderMessage(status, busy);
  }
}
