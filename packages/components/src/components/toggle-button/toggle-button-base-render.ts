import { getTextOfIds } from '../../functions/dom/get-text-of-ids.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { isWarUITestMode } from './toggle-button-config.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseHandlers } from './toggle-button-base-handlers.js';

/** Template rendering of the toggle button. */
export abstract class WarToggleButtonBaseRender extends WarToggleButtonBaseHandlers {
  /** Renders the toggle button base, icon and label. @exception default-path */
  override render() {
    const host = getToggleButtonHost(this);
    const on = host.pressedState;
    const text =
      (on ? this.pressedLabel : this.unpressedLabel) ||
      this.label.trim() ||
      host.slotText ||
      '';
    const glyph = (on ? this.pressedIcon : this.unpressedIcon) || this.icon;
    const kind =
      this.indicator === 'check' || this.indicator === 'dot'
        ? this.indicator
        : undefined;
    const describedText = getTextOfIds(this, this.describedBy);
    const hasVisible = !!(this.pressedLabel || this.unpressedLabel);
    return html`<button
        part="base button"
        type="button"
        ?disabled=${host.hardDisabled}
        aria-pressed=${String(on)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        aria-disabled=${ifDefined(host.hardDisabled ? 'true' : undefined)}
        aria-readonly=${ifDefined(this.readOnly ? 'true' : undefined)}
        aria-label=${ifDefined(getTextOfIds(this, this.labelledBy) || this.getAttribute('aria-label') || (hasVisible ? text : this.label.trim() || text) || undefined)}
        aria-describedby=${ifDefined(describedText ? 'desc' : undefined)}
        aria-keyshortcuts=${ifDefined(this.shortcut || undefined)}
        title=${ifDefined(this.tooltip || (this.shortcut ? `${text} (${this.shortcut})` : undefined))}
        @click=${host.handleClick}
        @keydown=${host.handleKeydown}
        @pointerdown=${host.handlePointerDown}
        data-pressed=${String(on)}
        style=${`--_td:${this.animated && !isWarUITestMode() ? Math.max(0, Number(this.transitionDuration) || 0) : 0}ms`}
        @blur=${host.handleBlur}
      >
        ${this.renderBody(on, text, glyph, kind, hasVisible)}</button
      >${describedText ? html`<span id="desc" class="sr">${describedText}</span>` : nothing}<span
        part="live"
        class="sr"
        role="status"
        aria-live="polite"
        >${host.liveText}</span
      >`;
  }

  /** Indicator, icons, label, badge and shortcut content of the button. @exception default-path */
  private renderBody(
    on: boolean,
    text: string,
    glyph: string | undefined,
    kind: string | undefined,
    hasVisible: boolean,
  ) {
    const host = getToggleButtonHost(this);
    return html`
        ${this.renderFeature('loading')}
        ${kind && on ? html`<span part="indicator" data-kind=${kind} aria-hidden="true"></span>` : nothing}
        <span part="start"
          ><slot name="start"></slot><slot name="prefix"></slot
        ></span>
        ${glyph ? html`<span part="icon" aria-hidden="true">${glyph}</span>` : nothing}
        <span part="slotted-icon"
          ><slot name="icon"></slot
          >${on ? html`<slot name="pressed-icon"></slot>` : html`<slot name="unpressed-icon"></slot>`}</span
        >
        <span part="label" dir="auto"
          >${hasVisible ? text : nothing}<slot
            ?hidden=${hasVisible}
            @slotchange=${host.onSlot}
          ></slot
        ></span>
        ${this.renderFeature('badge')}
        ${this.renderFeature('shortcut')}
        <span part="end"
          ><slot name="end"></slot><slot name="suffix"></slot
        ></span>
      `;
  }
}
