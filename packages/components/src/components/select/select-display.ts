import { html, nothing, type PropertyDeclarations } from 'lit';
import type { PropertyValues } from 'lit';
import {
  isRecord,
  read,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';
import { triState } from './select-multi.js';
import { SelectActions } from './select-actions.js';

/** A control inside an option, such as edit or delete. */
export interface WarSelectOptionAction {
  id: string;
  label: string;
  icon: string;
  /** `KeyboardEvent.key` that runs it on the active option with Alt. */
  shortcut?: string;
}

/** What a group heading template receives. */
export interface WarSelectGroupContext {
  label: string;
  key: string;
  options: unknown[];
  count: number;
  selected: number;
  expanded: boolean;
}

const initials = (label: string): string =>
  label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => [...word][0]!.toLocaleUpperCase())
    .join('');

const tone = (value: unknown): number =>
  [...str(value)].reduce((sum, char) => sum + char.codePointAt(0)!, 0) % 4;

/** Templates, avatars, collapsible groups and chip appearance. */
export abstract class SelectDisplay extends SelectActions {
  static override properties: PropertyDeclarations = {
    optionAvatar: { attribute: 'option-avatar' },
    avatarFallback: { attribute: 'avatar-fallback' },
    avatarShape: { attribute: 'avatar-shape', reflect: true },
    optionLayout: { attribute: 'option-layout', reflect: true },
    optionText: { attribute: 'option-text' },
    optionActions: { attribute: false },
    renderPlaceholder: { attribute: false },
    renderLoading: { attribute: false },
    renderError: { attribute: false },
    skeletonRows: { type: Number, attribute: 'skeleton-rows' },
    renderOverflow: { attribute: false },
    responsiveTags: {
      type: Boolean,
      attribute: 'responsive-tags',
      reflect: true,
    },
    lockDisabledTags: { type: Boolean, attribute: 'lock-disabled-tags' },
    tagTone: { attribute: 'tag-tone' },
    tagSize: { attribute: 'tag-size', reflect: true },
    tagShape: { attribute: 'tag-shape', reflect: true },
    tagVariant: { attribute: 'tag-variant', reflect: true },
    tagAnimation: { attribute: 'tag-animation', reflect: true },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    collapsedGroups: { attribute: false },
    defaultCollapsedGroups: { attribute: false },
    expandGroupOfSelected: {
      type: Boolean,
      attribute: 'expand-group-of-selected',
    },
    groupCountMode: { attribute: 'group-count' },
    indeterminateBehavior: { attribute: 'indeterminate-behavior' },
    groupClass: { attribute: 'group-class' },
    closedGroups: { state: true },
    fitted: { state: true },
  };

  /** Image URL of an option; initials stand in when it is missing. */
  declare optionAvatar: WarSelectAccessor | undefined;
  declare avatarFallback: 'initials' | 'none';
  declare avatarShape: 'circle' | 'rounded' | 'square';
  declare optionLayout: 'stacked' | 'inline';
  /** Spoken and typed-ahead text of an option, when it differs from the label. */
  declare optionText: WarSelectAccessor | undefined;
  declare optionActions: readonly WarSelectOptionAction[];
  declare renderPlaceholder: (() => unknown) | undefined;
  declare renderLoading: (() => unknown) | undefined;
  declare renderError: ((retry: () => void) => unknown) | undefined;
  /** Placeholder rows shown while loading. */
  declare skeletonRows: number;
  declare renderOverflow:
    ((count: number, options: unknown[]) => unknown) | undefined;
  /** Shows only the chips that fit on one line. */
  declare responsiveTags: boolean;
  declare lockDisabledTags: boolean;
  /** `primary`, `success`, `warning` or `danger` dot on a chip. */
  declare tagTone: WarSelectAccessor | undefined;
  declare tagSize: 'sm' | 'md' | 'lg';
  declare tagShape: 'rounded' | 'pill' | 'square';
  declare tagVariant: 'subtle' | 'outlined' | 'filled';
  declare tagAnimation: 'none' | 'fade' | 'scale';
  declare collapsibleGroups: boolean;
  /** Controlled list of closed groups; the app updates it on `war-group-toggle`. */
  declare collapsedGroups: readonly string[] | undefined;
  declare defaultCollapsedGroups: readonly string[];
  declare expandGroupOfSelected: boolean;
  declare groupCountMode: 'none' | 'total' | 'selected' | 'selected-total';
  /** What clicking a half-selected group does. */
  declare indeterminateBehavior: 'select' | 'clear';
  declare groupClass: string;
  declare protected closedGroups: ReadonlySet<string> | undefined;
  declare protected fitted: number;

  private fitKey = '';

  constructor() {
    super();
    Object.assign(this, {
      avatarFallback: 'initials',
      avatarShape: 'circle',
      optionLayout: 'stacked',
      optionActions: [],
      skeletonRows: 0,
      responsiveTags: false,
      lockDisabledTags: false,
      tagSize: 'md',
      tagShape: 'rounded',
      tagVariant: 'subtle',
      tagAnimation: 'none',
      collapsibleGroups: false,
      defaultCollapsedGroups: [],
      expandGroupOfSelected: false,
      groupCountMode: 'none',
      indeterminateBehavior: 'select',
      groupClass: '',
      closedGroups: undefined,
      fitted: 0,
    });
  }

  private get collapsed(): ReadonlySet<string> {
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

  private groupContext(group: string): WarSelectGroupContext {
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

  private clickGroup(group: string): void {
    const values = this.scope(group);
    const state = triState(this.working, values, this.equal);
    const clear = state === 'mixed' && this.indeterminateBehavior === 'clear';
    const before = this.working;
    if (clear)
      this.pick(
        before.filter(
          (value) =>
            !this.removable(values).some((entry) => this.equal(entry, value)),
        ),
        'deselect',
        'pointer',
      );
    else this.toggleValues(values, 'pointer');
    this.emit('group-select-all', {
      group,
      selected: !clear && state !== 'true',
    });
  }

  private groupCount(context: WarSelectGroupContext) {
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

  protected override renderGroupSection(
    group: string,
    id: string,
    rows: unknown,
  ): unknown {
    const context = this.groupContext(group);
    const title =
      this.renderGroup?.(group, context.count, context) ?? html`${group}`;
    const selectable = this.multiple && this.groupSelect;
    const state = selectable
      ? triState(this.working, this.scope(group), this.equal)
      : 'false';
    const collapsible = this.collapsibleGroups;
    const closed = this.isCollapsed(group);
    const toggle = () => this.toggleGroup(group, closed);
    const keep = (event: Event) => event.preventDefault();
    const label = selectable
      ? html`<button
          part="group-label"
          class=${this.groupClass}
          type="button"
          role="checkbox"
          aria-checked=${state}
          aria-label=${group}
          aria-description=${
            this.groupCountMode === 'none'
              ? nothing
              : `${context.selected}/${context.options.length}`
          }
          id=${id}
          data-state=${state}
          @mousedown=${keep}
          @click=${() => this.clickGroup(group)}
        >
          <span class="check" aria-hidden="true"
            >${state === 'true' ? '✓' : state === 'mixed' ? '–' : '☐'}</span
          >${title}${this.groupCount(context)}
        </button>`
      : collapsible
        ? html`<button
            part="group-label"
            class=${this.groupClass}
            type="button"
            id=${id}
            aria-expanded=${closed ? 'false' : 'true'}
            @mousedown=${keep}
            @click=${toggle}
          >
            <span class="chevron" aria-hidden="true">▾</span
            >${title}${this.groupCount(context)}
          </button>`
        : // prettier-ignore
          html`<div part="group-label" class=${this.groupClass} role="presentation" id=${id}>${title}${this.groupCount(context)}</div>`;
    return html`<div role="group" aria-labelledby=${id}>
      ${
        selectable && collapsible
          ? html`<div class="group-head">
              <button
                part="group-toggle"
                type="button"
                aria-label=${group}
                aria-expanded=${closed ? 'false' : 'true'}
                @mousedown=${keep}
                @click=${toggle}
              >
                <span class="chevron" aria-hidden="true">▾</span></button
              >${label}
            </div>`
          : label
      }
      ${closed ? nothing : rows}
    </div>`;
  }

  private avatar(item: Item) {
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

  private runOptionAction(action: WarSelectOptionAction, item: Item): void {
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

  protected override get showRetry(): boolean {
    return !this.renderError;
  }

  protected override removable(values: readonly unknown[]): unknown[] {
    const free = super.removable(values);
    return this.lockDisabledTags
      ? free.filter((value) => !this.itemOf(value)?.disabled)
      : free;
  }

  protected override get tagLimit(): number {
    return this.responsiveTags ? this.fitted : this.maxTags;
  }

  protected override decorateTag(option: unknown, content: unknown): unknown {
    const name =
      this.tagTone && isRecord(option)
        ? read(option, this.tagTone, 0)
        : undefined;
    return name
      ? html`<span class="tone" data-tone=${str(name)} aria-hidden="true"></span
          >${content}`
      : content;
  }

  /** Measures the chips again, for layouts that change without a resize. */
  recalculateLayout(): void {
    this.fitKey = '';
    this.fitted = 0;
    this.requestUpdate();
  }

  private sizes: ResizeObserver | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === 'function') {
      let width = 0;
      this.sizes = new ResizeObserver(([entry]) => {
        const next = Math.round(entry!.contentRect.width);
        if (this.responsiveTags && width && width !== next)
          this.recalculateLayout();
        width = next;
      });
      this.sizes.observe(this);
    }
    this.disposables.add(() => this.sizes?.disconnect());
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('value') || changed.has('responsiveTags')) {
      this.fitKey = '';
      this.fitted = 0;
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.responsiveTags || !this.multiple || this.fitted) return;
    const key = JSON.stringify(this.list.map(str));
    if (key === this.fitKey) return;
    const row = this.renderRoot.querySelector<HTMLElement>('[part=tags]');
    if (!row?.clientWidth) return;
    this.fitKey = key;
    const chips = [...row.querySelectorAll<HTMLElement>('[part=tag]')];
    const end = (node: HTMLElement) =>
      node.offsetLeft - row.offsetLeft + node.offsetWidth;
    if (!chips.length || end(chips.at(-1)!) <= row.clientWidth) return;
    // Room for the `+N` button.
    const room = row.clientWidth - 48;
    const fit = Math.max(1, chips.filter((node) => end(node) <= room).length);
    queueMicrotask(() => (this.fitted = fit));
  }
}
