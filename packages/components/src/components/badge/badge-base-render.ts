import { renderPseudoLabel } from './badge-messages.js';
import type { WarBadgeItem, WarBadgeItemState } from './badge-types.js';
import { parseCount, truncate } from './badge-count.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { STATUSES, BADGE_SIZES, NUMERIC_TEXT } from './badge-constants.js';
import { parseCustomSize } from './badge-color.js';
import { enumOr } from '../../base/variants.js';
import { safeHref } from './badge-storage.js';
import { getBadgeHost, getBadgeClass } from './badge-host.js';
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
        host.warn(`invalid item at ${index} ignored.`);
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
  private itemText(item: WarBadgeItem): string {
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
        name: label || this.itemText(item),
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
          const shown = this.itemText(item);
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
      host.recordFault('render', error);
      return (host.lastGoodView ??
        html`<span part="base" data-error role="status"
          >${host.t('badgeError')}</span
        >`) as ReturnType<typeof html>;
    }
  }
  /** Visually hidden sentence for loading, invalid, partial, error and feature states. */
  private renderStateMessage() {
    const host = getBadgeHost(this);
    const health = this.health;
    const features = Object.entries(host.featureStates);
    const parts: string[] = [];
    if (health === 'loading') parts.push(host.t('badgeLoading'));
    else if (health === 'invalid' && !host.invalidContent.trim())
      parts.push(host.t('badgeInvalid'));
    else if (health === 'partial') parts.push(host.t('badgePartial'));
    else if (health === 'error') parts.push(host.t('badgeError'));
    for (const [name, state] of features) {
      if (state === 'loading')
        parts.push(host.t('badgeFeatureLoading', { name }));
      if (state === 'failed')
        parts.push(host.t('badgeFeatureFailed', { name }));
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
    const status = host.statusName;
    const definition = status ? STATUSES[status] : undefined;
    const variant = definition?.tone ?? host.variant;
    const custom = host.customFill;
    const customSize = parseCustomSize(host.size);
    const keyword = enumOr(host.size, BADGE_SIZES, undefined);
    const visible = host.visibleText;
    const label = host.label.trim();
    const replaced =
      label !== '' && label.toLowerCase() !== visible.toLowerCase();
    const spokenStatus =
      status !== undefined && !replaced && visible.toLowerCase() !== status;
    const showIcon = host.icon !== '' || host.slottedIcon;
    const empty = host.isEmpty;
    const parts = !host.lazyParts || host.partsReady;
    const counter = host.counterText;
    const delta = host.deltaInfo;
    const suffix = host.suffixText;
    const asyncLoading = host.isAsync && host.asyncStatus === 'loading';
    const info = host.content;
    const fullTitle =
      host.value == null &&
      info.display !== '' &&
      `${info.full}${suffix}` !== info.display
        ? `${info.full}${suffix}`
        : undefined;
    const text =
      host.slottedText || counter || host.text.trim() || status || '';
    const numeric = NUMERIC_TEXT.test(text);
    const stateText = [
      host.selected ? 'selected' : '',
      host.disabled ? 'disabled' : '',
    ]
      .filter(Boolean)
      .join(', ');
    const control = host.isControl;
    const focusable = host.focusable;
    const selfFocusable = host.selfFocusable;
    const valueLive = host.live && counter !== undefined;
    const slotTip = host.slottedTooltip && !focusable;
    const describedby = focusable || slotTip ? 'tooltip' : undefined;
    const details = host.details().join('; ');
    const mode = host.textAlternative;
    const alternative =
      mode === 'hidden' ? '' : mode === 'visible' ? this.describe() : details;
    const baseDescribedBy =
      [
        alternative ? 'description' : '',
        selfFocusable || slotTip ? 'tooltip' : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const content = html`${
        replaced ? html`<span class="sr-only">${label}</span>` : nothing
      }
      ${stateText ? html`<span class="sr-only">(${stateText}) </span>` : nothing}
      ${
        spokenStatus && !replaced
          ? html`<span class="sr-only">${status}: </span>`
          : nothing
      }
      ${
        definition
          ? html`<span part="status" aria-hidden="true"
              >${definition.glyph}</span
            >`
          : nothing
      }
      <span part="icon" aria-hidden="true" ?hidden=${!showIcon}
        ><slot name="icon" @slotchange=${host.handleSlot}
          >${host.iconGlyph}</slot
        ></span
      >
      <span
        part="label"
        data-testid=${ifDefined(getBadgeClass(this).testHooks ? 'war-badge-label' : undefined)}
        aria-hidden=${ifDefined(replaced || valueLive ? 'true' : undefined)}
        ><span part=${ifDefined(numeric ? 'count' : undefined)}
          ><slot @slotchange=${host.handleSlot}
            >${
              counter ??
              renderPseudoLabel(
                truncate(host.text.trim(), host.maxCharsValue) || status,
                host.pseudoLocale,
              )
            }</slot
          ></span
        ></span
      >${
        host.summarisedExact
          ? html`<span class="sr-only"> (${host.summarisedExact})</span>`
          : nothing
      }${suffix && !host.compact ? html`<span part="suffix">${suffix}</span>` : nothing}${
        delta && parts && !host.compact
          ? html`<span part="delta" aria-hidden="true">${delta.text}</span>`
          : nothing
      }
      <span
        part="dot"
        aria-hidden="true"
        ?hidden=${!empty || host.slottedEmpty}
      ></span>
      <span part="empty" ?hidden=${!empty || !host.slottedEmpty}
        ><slot name="empty" @slotchange=${host.handleSlot}></slot
      ></span>`;
    let body = content;
    if (control && host.isLink) {
      body = html`<a
        part="control"
        href=${ifDefined(host.disabled ? undefined : safeHref(host.href))}
        target=${ifDefined(host.target || undefined)}
        rel=${ifDefined(
          host.rel || (host.target === '_blank' ? 'noopener' : undefined),
        )}
        role=${ifDefined(host.disabled ? 'link' : undefined)}
        tabindex=${ifDefined(host.disabled ? -1 : undefined)}
        aria-disabled=${ifDefined(host.disabled ? 'true' : undefined)}
        aria-describedby=${ifDefined(describedby)}
        @click=${host.handleControlClick}
        >${content}</a
      >`;
    } else if (control) {
      body = html`<button
        part="control"
        type="button"
        ?disabled=${host.disabled}
        aria-describedby=${ifDefined(describedby)}
        @click=${host.handleControlClick}
      >
        ${content}
      </button>`;
    }
    return html`<span
        part="base"
        role=${ifDefined(
          host.live && !valueLive
            ? 'status'
            : selfFocusable
              ? 'group'
              : undefined,
        )}
        tabindex=${ifDefined(selfFocusable ? '0' : undefined)}
        aria-label=${ifDefined(
          selfFocusable && this.accessibleName
            ? this.accessibleName
            : undefined,
        )}
        aria-describedby=${ifDefined(baseDescribedBy)}
        title=${ifDefined(
          fullTitle ??
            (visible && !replaced && !focusable && !slotTip
              ? visible
              : undefined),
        )}
        aria-busy=${ifDefined(host.loading || asyncLoading ? 'true' : undefined)}
        ?data-empty=${empty}
        ?data-selected=${host.selected}
        ?data-loading=${host.loading || asyncLoading}
        ?data-error=${host.isAsync && host.asyncStatus === 'error'}
        ?data-dot=${host.dot}
        data-trend=${ifDefined(delta?.trend)}
        ?data-interactive=${control || host.dismissible || focusable}
        ?data-clickable=${control && !host.disabled}
        ?data-disabled=${host.disabled}
        @pointerenter=${host.handlePointerEnter}
        @pointerleave=${host.handlePointerLeave}
        @focus=${host.handleFocus}
        @focusin=${host.handleFocus}
        @blur=${host.handleBlur}
        @focusout=${host.handleBlur}
        @keydown=${host.handleKeydown}
        data-variant=${variant}
        data-appearance=${host.appearance}
        data-shape=${host.shape}
        data-elevation=${host.elevation}
        data-custom=${ifDefined(custom?.kind)}
        ?data-custom-size=${!keyword && customSize !== undefined}
        ?data-ring=${host.ring || host.bordered}
        ?data-bordered=${host.bordered}
        ?data-pulse=${host.pulse && parts}
        ?data-compact=${host.compact}
        data-testid=${ifDefined(getBadgeClass(this).testHooks ? 'war-badge' : undefined)}
      >
        ${body} ${this.renderStateMessage()}
        ${
          valueLive
            ? html`<span class="sr-only" role="status">${host.announced}</span>`
            : nothing
        }
        ${
          host.dismissible
            ? html`<button
                part="dismiss"
                type="button"
                aria-label=${host.dismissLabel.trim() || 'Dismiss'}
                aria-describedby=${ifDefined(control ? undefined : describedby)}
                ?disabled=${host.disabled}
                @click=${host.handleDismissClick}
              >
                <span aria-hidden="true">✕</span>
              </button>`
            : nothing
        }
        <span
          part=${slotTip ? 'tooltip' : 'tooltip-slot'}
          id=${ifDefined(slotTip ? 'tooltip' : undefined)}
          role=${ifDefined(slotTip ? 'tooltip' : undefined)}
          ?hidden=${!slotTip}
          ><slot name="tooltip" @slotchange=${host.handleSlot}></slot
        ></span>
        ${
          focusable
            ? html`<span
                id="tooltip"
                part="tooltip"
                role="tooltip"
                ?hidden=${!host.tooltipOpen}
                ><span part="tooltip-content">${host.tooltip}</span></span
              >`
            : nothing
        }
      </span>
      ${
        alternative
          ? html`<span
              id="description"
              part="description"
              ?data-visible=${mode === 'visible'}
              ?hidden=${mode !== 'visible'}
              >${alternative}</span
            >`
          : nothing
      }
      <span part="announcer" aria-live="polite" aria-atomic="true"
        >${host.announcement}</span
      >`;
  }
}
