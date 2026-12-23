import { css, html } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { createToaster } from './toast-store.js';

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
