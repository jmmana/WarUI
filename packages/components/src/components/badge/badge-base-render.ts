import type { WarBadgeItem, WarBadgeItemState } from './badge-types.js';
import { parseCount } from './badge-count.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { getBadgeHost, getBadgeClass } from './badge-host.js';
import { computeBadgeView } from './badge-view-state.js';
import { renderBadgeView } from './badge-view-render.js';
import { BadgeBaseDiagnostics } from './badge-base-diagnostics.js';

/** Item list and view rendering of the badge. */
export abstract class BadgeBaseRender extends BadgeBaseDiagnostics {
  /** Data-driven list of badges; entries are validated and keyed. */
  declare items: readonly WarBadgeItem[] | undefined;
  private get validItems(): Array<{ item: WarBadgeItem; key: string }> {
    const host = getBadgeHost(this);
    const list: readonly unknown[] = Array.isArray(this.items)
      ? this.items
      : [];
    const seen = new Set<string>();
    const valid: Array<{ item: WarBadgeItem; key: string }> = [];
    list.forEach((entry, index) => {
      if (entry === null || typeof entry !== 'object') {
        host.emitWarning(`invalid item at ${index} ignored.`);
        return;
      }
      const item = entry as WarBadgeItem;
      if (item.hidden === true) return;
      let key = String(item.key ?? index);
      while (seen.has(key)) key = `${key}~`;
      seen.add(key);
      valid.push({ item, key });
    });
    return valid;
  }
  private getItemText(item: WarBadgeItem): string {
    const value = parseCount(item.value);
    const text = typeof item.text === 'string' ? item.text.trim() : '';
    return text || (value === undefined ? '' : String(value));
  }
  /** Name, value, position and state of every visible item. */
  get itemStates(): WarBadgeItemState[] {
    const valid = this.validItems;
    return valid.map(({ item, key }, index) => {
      const label = typeof item.label === 'string' ? item.label.trim() : '';
      const tone = String(item.variant ?? 'neutral');
      return {
        key,
        name: label || this.getItemText(item),
        value: parseCount(item.value),
        position: index + 1,
        size: valid.length,
        state: [
          item.selected ? 'selected' : '',
          item.disabled ? 'disabled' : '',
        ]
          .filter(Boolean)
          .join(', '),
        variant: /^[a-z-]+$/.test(tone) ? tone : 'neutral',
      };
    });
  }
  private renderItems() {
    const host = getBadgeHost(this);
    const valid = this.validItems;
    const states = this.itemStates;
    return html`<span
      part="items"
      role="list"
      aria-label=${ifDefined(host.label.trim() || undefined)}
      >${repeat(
        states,
        (state) => state.key,
        (state, index) => {
          const item = (valid[index] as { item: WarBadgeItem }).item;
          const shown = this.getItemText(item);
          return html`<span
            part="item"
            role="listitem"
            aria-posinset=${state.position}
            aria-setsize=${state.size}
            aria-label=${ifDefined(state.name !== shown ? state.name : undefined)}
            aria-disabled=${ifDefined(item.disabled ? 'true' : undefined)}
            aria-current=${ifDefined(item.selected ? 'true' : undefined)}
            data-key=${state.key}
            data-variant=${state.variant}
            ?data-selected=${item.selected === true}
            ?data-disabled=${item.disabled === true}
            >${shown}</span
          >`;
        },
      )}</span
    >`;
  }
  override render() {
    const host = getBadgeHost(this);
    try {
      const view = this.renderView();
      host.lastGoodView = view;
      return view;
    } catch (error) {
      host.handleFault('render', error);
      return (host.lastGoodView ??
        html`<span part="base" data-error role="status"
          >${host.i18n.message('badgeError')}</span
        >`) as ReturnType<typeof html>;
    }
  }
  /** Visually hidden sentence for loading, invalid, partial, error and feature states. */
  private renderStateMessage() {
    const host = getBadgeHost(this);
    const health = this.health;
    const features = Object.entries(host.featureStates);
    const parts: string[] = [];
    if (health === 'loading') parts.push(host.i18n.message('badgeLoading'));
    else if (health === 'invalid' && !host.invalidContent.trim())
      parts.push(host.i18n.message('badgeInvalid'));
    else if (health === 'partial') parts.push(host.i18n.message('badgePartial'));
    else if (health === 'error') parts.push(host.i18n.message('badgeError'));
    for (const [name, state] of features) {
      if (state === 'loading')
        parts.push(host.i18n.message('badgeFeatureLoading', { name }));
      if (state === 'failed')
        parts.push(host.i18n.message('badgeFeatureFailed', { name }));
    }
    return parts.length
      ? html`<span class="sr-only" part="state-message" role="status"
          >${parts.join(' ')}</span
        >`
      : nothing;
  }
  private renderView() {
    const host = getBadgeHost(this);
    if (this.validItems.length > 0) return this.renderItems();
    return renderBadgeView(host, computeBadgeView(host), getBadgeClass(this).testHooks, this.renderStateMessage());
  }
}
