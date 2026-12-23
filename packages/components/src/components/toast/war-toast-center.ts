import type { PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarToastHistoryEntry } from './toast-history.js';
import type { WarToasterStore } from './toast-store.js';
import { en as toastEnglish } from '@warlockcode/warui-core/i18n/messages/toast';
import { registerMessages } from '../../base/messages.js';
import type { WarToastCenterPlacement, WarToastCenterGroupBy, Row } from './toast-center-types.js';
import { WarToastBadge } from './toast-center-constants.js';

import { getToastCenterHost } from './toast-center-host.js';
import { TOAST_CENTER_LAYOUT_STYLES } from './toast-center-styles-layout.js';
import { store, willUpdate, attach, show, hide, toggle, setOpen, scrollToEntry, text, visible, rows, virtual, onFilter, clear, toggleRead, onKey, updated, window } from './toast-center-entries.js';
import { renderRow, render } from './toast-center-render.js';

export type { WarToastCenterPlacement, WarToastCenterGroupBy } from './toast-center-types.js';
export { WarToastBadge } from './toast-center-constants.js';

registerMessages('toast', 'en', toastEnglish);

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

  static override styles = [
    TOAST_CENTER_LAYOUT_STYLES,
  ];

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

  get store(): WarToasterStore { return store(getToastCenterHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    this.attach();
  }

  override disconnectedCallback(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getToastCenterHost(this), changed); }

  private attach(): void { attach(getToastCenterHost(this)); }

  /** Opens the panel (popover and drawer placements). */
  show(): void { show(getToastCenterHost(this)); }

  hide(): void { hide(getToastCenterHost(this)); }

  toggle(): void { toggle(getToastCenterHost(this)); }

  private setOpen(open: boolean): void { setOpen(getToastCenterHost(this), open); }

  /** Scrolls the list so the entry is visible. */
  scrollToEntry(id: string): void { scrollToEntry(getToastCenterHost(this), id); }

  private text(key: string, values: Record<string, string | number> = {},): string { return text(getToastCenterHost(this), key, values); }

  private visible(): WarToastHistoryEntry[] { return visible(getToastCenterHost(this)); }

  private rows(): Row[] { return rows(getToastCenterHost(this)); }

  private virtual(total: number): boolean { return virtual(getToastCenterHost(this), total); }

  private onFilter(event: Event): void { onFilter(getToastCenterHost(this), event); }

  private clear(): void { clear(getToastCenterHost(this)); }

  private toggleRead(entry: WarToastHistoryEntry): void { toggleRead(getToastCenterHost(this), entry); }

  private onKey(event: KeyboardEvent, entry?: WarToastHistoryEntry): void { onKey(getToastCenterHost(this), event, entry); }

  protected override updated(): void { updated(getToastCenterHost(this)); }

  private window(total: number): [number, number] { return window(getToastCenterHost(this), total); }

  private renderRow(row: Row) { return renderRow(getToastCenterHost(this), row); }

  override render() { return render(getToastCenterHost(this)); }
}

defineWarElement('toast-center', WarToastCenter);

defineWarElement('toast-badge', WarToastBadge);
