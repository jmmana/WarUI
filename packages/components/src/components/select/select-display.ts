import { triState } from './select-multi.js';
import { html, nothing, type PropertyValues } from 'lit';
import { isRecord, read, str } from './select-model.js';
import { SelectDisplayRows } from './select-display-rows.js';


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

/** Templates, avatars, collapsible groups and chip appearance. */
export abstract class SelectDisplay extends SelectDisplayRows {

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
    const label = this.renderGroupLabel(selectable, state, group, context, id, keep, title, collapsible, closed, toggle);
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


  /** Renders the group heading as a checkbox, a collapse button or plain text. */
  private renderGroupLabel(selectable: boolean, state: string, group: string, context: WarSelectGroupContext, id: string, keep: (event: Event) => void, title: unknown, collapsible: boolean, closed: boolean, toggle: () => void) {
    return selectable
      ? html`<button
          part="group-label"
          class=${this.groupClass}
          type="button"
          role="checkbox"
          aria-checked=${state}
          aria-label=${group}
          aria-description=${this.groupCountMode === 'none'
          ? nothing
          : `${context.selected}/${context.options.length}`}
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


  /** Restores the saved signature when the element connects. */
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


  /** Measures the tags again when the value or tag fitting changes. */
  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('value') || changed.has('responsiveTags')) {
      this.fitKey = '';
      this.fitted = 0;
    }
  }


  /** Fits the tags to the available width after a render. */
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

