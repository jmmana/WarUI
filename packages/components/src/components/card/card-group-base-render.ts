import { getCardGroupHost } from './card-group-host.js';
import {
  type CardStorage,
  defaultStorage,
  SELECTION_MODES,
  gapOf,
  ORIENTATIONS,
} from './card-group.js';
import { enumOr } from '../../base/variants.js';
import { html, nothing } from 'lit';
import { getCount } from './war-card-group-helpers.js';
import { CardGroupVirtualBase } from './card-group-base-virtual.js';

/** Holds the item list helpers, aria syncing and rendering of the card group. */
export class CardGroupRenderBase extends CardGroupVirtualBase {
  // Rendering

  protected identity(): { id: string; label: string } {
    return { id: this.id, label: this.label };
  }

  protected estimate(): number {
    return Math.min(10000, getCount(this.estimateSize, 120, 8));
  }

  protected itemList(): unknown[] {
    return Array.isArray(this.items) ? this.items : [];
  }

  protected storageOf(): CardStorage | undefined {
    const s = this.storage as unknown;
    if (
      typeof s === 'object' &&
      s !== null &&
      typeof (s as { getItem?: unknown }).getItem === 'function' &&
      typeof (s as { setItem?: unknown }).setItem === 'function'
    )
      return this.storage;
    return defaultStorage();
  }

  protected visibleCards(): HTMLElement[] {
    return getCardGroupHost(this)
      .cards()
      .filter((card) => card.visible && !card.hasAttribute('data-war-dimmed'));
  }

  protected say(text: string): void {
    this.announcement = text === this.announcement ? `${text}​` : text;
  }

  protected syncAria(): void {
    const authored = this.hasAttribute('role') && !this.autoRole;
    if (!authored) {
      const role = this.virtual
        ? ''
        : enumOr(this.selectionMode, SELECTION_MODES, 'none') === 'single'
          ? 'radiogroup'
          : 'group';
      if (role) this.setAttribute('role', role);
      else this.removeAttribute('role');
      this.autoRole = role !== '';
    }
    if (!this.hasAttribute('aria-label') || this.autoLabel) {
      if (this.label && !this.virtual)
        this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
      this.autoLabel = !!this.label && !this.virtual;
    }
    if (this.loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
  }

  protected filterActive(): boolean {
    return (
      typeof this.predicate === 'function' ||
      String(this.filter ?? '').trim() !== ''
    );
  }

  protected emptyText(): string {
    return (
      this.emptyLabel ||
      this.i18n.message(
        this.filterActive() ? 'cardGroupNoMatch' : 'cardGroupEmpty',
      )
    );
  }

  protected override render() {
    const gap = gapOf(this.gap);
    const orientation = enumOr(this.orientation, ORIENTATIONS, 'vertical');
    return html`<div
        part="base container"
        class="base"
        data-orientation=${orientation}
        ?data-columns=${getCardGroupHost(this).effectiveColumns > 1}
        style=${`--_gap:${gap};--_columns:${getCardGroupHost(this).effectiveColumns}`}
      >
        ${
          this.virtual
            ? this.renderVirtual()
            : html`<slot @slotchange=${this.onSlot}></slot>`
        }
        <div part="empty" ?hidden=${!this.isEmpty}>
          <slot name="empty"
            ><span part="empty-message">${this.emptyText()}</span>${
              this.filterActive()
                ? html`<button
                    type="button"
                    part="clear"
                    @click=${() => getCardGroupHost(this).clearFilter()}
                  >
                    ${this.i18n.message('cardGroupClearFilter')}
                  </button>`
                : nothing
            }</slot
          >
        </div>
      </div>
      <div class="sr-only" role="status" aria-live="polite">
        ${this.announcement}
      </div>`;
  }
}
