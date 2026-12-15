import { css, html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarToastHistoryEntry } from './toast-history.js';
import { createToaster, type WarToasterStore } from './toast-store.js';
import { en as toastEnglish } from '@warlockcode/warui-core/i18n/messages/toast';
import { registerMessages } from '../../base/messages.js';

registerMessages('toast', 'en', toastEnglish);

export type WarToastCenterPlacement = 'inline' | 'popover' | 'drawer';
export type WarToastCenterGroupBy = 'none' | 'day' | 'type';

interface Row {
  kind: 'group' | 'entry';
  key: string;
  label?: string;
  entry?: WarToastHistoryEntry;
}

/**
 * Notification centre: the dismissed-toast history as a list with read state,
 * filters, grouping, keyboard shortcuts and optional virtual scrolling.
 *
 * @tag war-toast-center
 *
 * @fires {CustomEvent<{open:boolean}>} war-center-open-change - The panel opened or closed.
 * @fires {CustomEvent<{filter:string}>} war-filter-change - The type filter changed.
 * @csspart panel - The list container.
 * @csspart trigger - The button that opens a popover or drawer.
 * @csspart entry - One notification.
 * @csspart group - A group heading.
 * @csspart empty - The empty message.
 */
export class WarToastCenter extends WarElement {
  static override properties = {
    toasterId: { type: String, attribute: 'toaster-id' },
    placement: { type: String, reflect: true },
    open: { type: Boolean, reflect: true },
    emptyText: { type: String, attribute: 'empty-text' },
    groupBy: { type: String, attribute: 'group-by' },
    filter: { type: String },
    confirmClear: { type: Boolean, attribute: 'confirm-clear' },
    clearLabel: { type: String, attribute: 'clear-label' },
    keyboardShortcuts: { type: Boolean, attribute: 'keyboard-shortcuts' },
    virtualize: { type: String },
    estimatedRowHeight: { type: Number, attribute: 'estimated-row-height' },
    overscan: { type: Number },
    renderEntry: { attribute: false },
    entries: { state: true },
    scrollTop: { state: true },
    confirming: { state: true },
  };

  static override styles = css`
    :host {
      display: block;
    }
    [part='panel'] {
      display: flex;
      flex-direction: column;
      max-block-size: var(--war-toast-center-height, 24rem);
      min-inline-size: 16rem;
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      border: var(--war-border-width) solid var(--war-color-border);
      border-radius: var(--war-radius-md);
    }
    :host([placement='popover']),
    :host([placement='drawer']) {
      position: relative;
      display: inline-block;
    }
    :host([placement='popover']) [part='panel'] {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-end: 0;
      z-index: 1;
    }
    :host([placement='drawer']) [part='panel'] {
      position: fixed;
      inset-block: 0;
      inset-inline-end: 0;
      max-block-size: none;
      z-index: 1;
    }
    :host(:not([open])[placement='popover']) [part='panel'],
    :host(:not([open])[placement='drawer']) [part='panel'] {
      display: none;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      gap: var(--war-space-sm);
      align-items: center;
      padding: var(--war-space-sm);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      overflow: auto;
    }
    [part='entry'] {
      display: flex;
      gap: var(--war-space-sm);
      align-items: center;
      padding: var(--war-space-sm);
      min-block-size: var(--war-toast-center-row, 3rem);
      box-sizing: border-box;
    }
    [part='entry'][data-unread] {
      font-weight: bold;
    }
    [part='entry'] .text {
      flex: 1;
      min-inline-size: 0;
    }
    [part='group'] {
      font-size: var(--war-font-size-sm);
      padding: var(--war-space-sm);
      opacity: 0.7;
    }
    .spacer-top {
      block-size: var(--war-toast-center-top, 0px);
    }
    .spacer-bottom {
      block-size: var(--war-toast-center-bottom, 0px);
    }
    [part='empty'] {
      padding: var(--war-space-md);
    }
    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    button {
      font: inherit;
      color: inherit;
      background: transparent;
      border: var(--war-border-width) solid currentColor;
      border-radius: var(--war-radius-md);
      cursor: pointer;
    }
  `;

  declare toasterId: string;
  declare placement: WarToastCenterPlacement;
  declare open: boolean;
  declare emptyText: string | undefined;
  declare groupBy: WarToastCenterGroupBy;
  declare filter: string;
  declare confirmClear: boolean;
  declare clearLabel: string | undefined;
  declare keyboardShortcuts: boolean;
  /** `auto` turns virtual scrolling on above 100 rows. */
  declare virtualize: 'auto' | 'true' | 'false';
  declare estimatedRowHeight: number;
  declare overscan: number;
  /** Custom row content; keep the standard controls or add your own. */
  declare renderEntry: ((entry: WarToastHistoryEntry) => unknown) | undefined;
  declare entries: WarToastHistoryEntry[];
  declare scrollTop: number;
  declare confirming: boolean;

  private readonly localize = new LocalizeController(this);
  private bound?: WarToasterStore;
  private unsubscribe?: () => void;

  constructor() {
    super();
    this.toasterId = 'default';
    this.placement = 'inline';
    this.open = false;
    this.groupBy = 'none';
    this.filter = 'all';
    this.confirmClear = true;
    this.keyboardShortcuts = true;
    this.virtualize = 'auto';
    this.estimatedRowHeight = 48;
    this.overscan = 5;
    this.entries = [];
    this.scrollTop = 0;
    this.confirming = false;
  }

  get store(): WarToasterStore {
    return createToaster({ id: this.toasterId });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.attach();
  }

  override disconnectedCallback(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('toasterId') && this.isConnected) this.attach();
  }

  private attach(): void {
    this.unsubscribe?.();
    const store = this.store;
    this.bound = store;
    const sync = () => {
      this.entries = store.getHistory();
    };
    sync();
    this.unsubscribe = store.subscribeHistory(sync);
  }

  /** Opens the panel (popover and drawer placements). */
  show(): void {
    this.setOpen(true);
  }

  hide(): void {
    this.setOpen(false);
  }

  toggle(): void {
    this.setOpen(!this.open);
  }

  private setOpen(open: boolean): void {
    if (open === this.open) return;
    this.open = open;
    this.emit('center-open-change', { open });
  }

  /** Scrolls the list so the entry is visible. */
  scrollToEntry(id: string): void {
    const index = this.rows().findIndex((row) => row.entry?.id === id);
    if (index < 0) return;
    const list = this.shadowRoot?.querySelector<HTMLElement>('ul');
    if (list) {
      list.scrollTop = index * this.estimatedRowHeight;
      this.scrollTop = list.scrollTop;
    }
  }

  private text(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    return this.localize.message(key, values);
  }

  private visible(): WarToastHistoryEntry[] {
    return this.filter === 'all'
      ? this.entries
      : this.entries.filter((e) => e.type === this.filter);
  }

  private rows(): Row[] {
    const entries = this.visible();
    if (this.groupBy === 'none')
      return entries.map((entry) => ({ kind: 'entry', key: entry.id, entry }));
    const rows: Row[] = [];
    let last = '';
    const start = new Date().setHours(0, 0, 0, 0);
    for (const entry of entries) {
      const label =
        this.groupBy === 'type'
          ? entry.type
          : entry.dismissedAt >= start
            ? this.text('toastCenterToday')
            : this.text('toastCenterEarlier');
      if (label !== last) {
        rows.push({ kind: 'group', key: `group:${label}`, label });
        last = label;
      }
      rows.push({ kind: 'entry', key: entry.id, entry });
    }
    return rows;
  }

  private virtual(total: number): boolean {
    return (
      this.virtualize === 'true' || (this.virtualize === 'auto' && total > 100)
    );
  }

  private onFilter(event: Event): void {
    this.filter = (event.target as HTMLSelectElement).value;
    this.emit('filter-change', { filter: this.filter });
  }

  private clear(): void {
    if (this.confirmClear && !this.confirming) {
      this.confirming = true;
      return;
    }
    this.confirming = false;
    this.bound?.clearHistory(
      this.filter === 'all' ? undefined : { type: this.filter },
    );
  }

  private toggleRead(entry: WarToastHistoryEntry): void {
    if (entry.read) this.bound?.markUnread(entry.id);
    else this.bound?.markRead(entry.id);
  }

  private onKey(event: KeyboardEvent, entry?: WarToastHistoryEntry): void {
    if (!this.keyboardShortcuts) return;
    const rows = Array.from(
      this.shadowRoot?.querySelectorAll<HTMLElement>('[part="entry"]') ?? [],
    );
    const index = rows.indexOf(event.currentTarget as HTMLElement);
    if (event.key === 'ArrowDown') rows[index + 1]?.focus();
    else if (event.key === 'ArrowUp') rows[index - 1]?.focus();
    else if (event.key === 'Escape' && this.placement !== 'inline') this.hide();
    else if (entry && (event.key === 'r' || event.key === 'R'))
      this.toggleRead(entry);
    else if (entry && event.key === 'Delete') this.bound?.removeEntry(entry.id);
    else if (event.key.toLowerCase() === 'a' && event.shiftKey)
      this.bound?.markAllRead();
    else return;
    event.preventDefault();
  }

  protected override updated(): void {
    const total = this.rows().length;
    if (!this.virtual(total)) {
      this.style.removeProperty('--war-toast-center-top');
      this.style.removeProperty('--war-toast-center-bottom');
      return;
    }
    const [from, to] = this.window(total);
    this.style.setProperty(
      '--war-toast-center-top',
      `${from * this.estimatedRowHeight}px`,
    );
    this.style.setProperty(
      '--war-toast-center-bottom',
      `${(total - to) * this.estimatedRowHeight}px`,
    );
  }

  private window(total: number): [number, number] {
    const view = 400;
    const first = Math.max(
      0,
      Math.floor(this.scrollTop / this.estimatedRowHeight) - this.overscan,
    );
    const last = Math.min(
      total,
      Math.ceil((this.scrollTop + view) / this.estimatedRowHeight) +
        this.overscan,
    );
    return [first, last];
  }

  private renderRow(row: Row) {
    if (row.kind === 'group')
      return html`<li part="group" role="presentation">${row.label}</li>`;
    const entry = row.entry!;
    return html`<li
      part="entry"
      tabindex="0"
      role="listitem"
      data-id=${entry.id}
      data-type=${entry.type}
      ?data-unread=${!entry.read}
      @keydown=${(event: KeyboardEvent) => this.onKey(event, entry)}
    >
      ${
        this.renderEntry
          ? this.renderEntry(entry)
          : html`<span class="text"
              >${entry.message}${
                entry.description
                  ? html`<small> ${entry.description}</small>`
                  : nothing
              }</span
            >`
      }
      <button
        type="button"
        data-action=${entry.read ? 'unread' : 'read'}
        @click=${() => this.toggleRead(entry)}
      >
        ${this.text(entry.read ? 'toastCenterMarkUnread' : 'toastCenterMarkRead')}
      </button>
      <button
        type="button"
        data-action="remove"
        @click=${() => this.bound?.removeEntry(entry.id)}
      >
        ${this.text('toastCenterRemove')}
      </button>
    </li>`;
  }

  override render() {
    const rows = this.rows();
    const virtual = this.virtual(rows.length);
    const [from, to] = virtual ? this.window(rows.length) : [0, rows.length];
    const types = [...new Set(this.entries.map((e) => e.type))];
    const unread = this.entries.filter((e) => !e.read).length;
    const panel = html`<div
      part="panel"
      role="region"
      aria-label=${this.text('toastCenterTitle')}
    >
      <header>
        <strong>${this.text('toastCenterTitle')}</strong>
        <label>
          <span class="visually-hidden">${this.text('toastCenterFilter')}</span>
          <select @change=${(event: Event) => this.onFilter(event)}>
            <option value="all" ?selected=${this.filter === 'all'}>
              ${this.text('toastCenterFilterAll')}
            </option>
            ${types.map(
              (type) =>
                html`<option value=${type} ?selected=${this.filter === type}>
                  ${type}
                </option>`,
            )}
          </select>
        </label>
        <button
          type="button"
          data-action="mark-all"
          ?disabled=${unread === 0}
          @click=${() => this.bound?.markAllRead()}
        >
          ${this.text('toastCenterMarkAllRead')}
        </button>
        <button
          type="button"
          data-action="clear"
          ?disabled=${rows.length === 0}
          @click=${() => this.clear()}
        >
          ${
            this.confirming
              ? this.text('toastCenterClearConfirm')
              : (this.clearLabel ?? this.text('toastCenterClear'))
          }
        </button>
      </header>
      ${
        rows.length === 0
          ? html`<p part="empty">
              ${this.emptyText ?? this.text('toastCenterEmpty')}
            </p>`
          : html`<ul
              @scroll=${(event: Event) => {
                if (virtual)
                  this.scrollTop = (event.target as HTMLElement).scrollTop;
              }}
            >
              ${virtual ? html`<li class="spacer-top" aria-hidden="true"></li>` : nothing}
              ${repeat(
                rows.slice(from, to),
                (row) => row.key,
                (row) => this.renderRow(row),
              )}
              ${virtual ? html`<li class="spacer-bottom" aria-hidden="true"></li>` : nothing}
            </ul>`
      }
    </div>`;
    if (this.placement === 'inline') return panel;
    return html`<button
        part="trigger"
        type="button"
        aria-expanded=${this.open ? 'true' : 'false'}
        aria-label=${`${this.text('toastCenterOpen')}${unread ? `, ${this.text('toastCenterUnread', { count: unread })}` : ''}`}
        @click=${() => this.toggle()}
      >
        <slot name="trigger">${this.text('toastCenterTitle')}</slot>
        ${unread ? html`<war-toast-badge toaster-id=${this.toasterId}></war-toast-badge>` : nothing}
      </button>
      ${panel}`;
  }
}

/**
 * Unread counter for the history of a toaster.
 *
 * @tag war-toast-badge
 */
export class WarToastBadge extends WarElement {
  static override properties = {
    toasterId: { type: String, attribute: 'toaster-id' },
    max: { type: Number },
    count: { state: true },
  };
  static override styles = css`
    :host([hidden]),
    :host([data-empty]) {
      display: none;
    }
    span {
      display: inline-block;
      min-inline-size: 1.25rem;
      padding-inline: var(--war-space-xs);
      text-align: center;
      border-radius: 999px;
      background: var(--war-color-danger);
      color: var(--war-color-on-danger, var(--war-color-surface));
      font-size: var(--war-font-size-sm);
    }
  `;
  declare toasterId: string;
  declare max: number;
  declare count: number;
  private readonly localize = new LocalizeController(this);
  private unsubscribe?: () => void;

  constructor() {
    super();
    this.toasterId = 'default';
    this.max = 99;
    this.count = 0;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const store = createToaster({ id: this.toasterId });
    const sync = () => {
      this.count = store.getUnreadCount();
      this.toggleAttribute('data-empty', this.count === 0);
    };
    sync();
    this.unsubscribe = store.subscribeHistory(sync);
  }

  override disconnectedCallback(): void {
    this.unsubscribe?.();
    super.disconnectedCallback();
  }

  override render() {
    const label = this.localize.message('toastCenterUnread', {
      count: this.count,
    });
    return html`<span role="status" aria-label=${label}
      >${this.count > this.max ? `${this.max}+` : this.count}</span
    >`;
  }
}

defineWarElement('toast-center', WarToastCenter);
defineWarElement('toast-badge', WarToastBadge);
