import { icons } from './rating-icons.js';
import { enumOr, WAR_SIZES } from '../../base/variants.js';
import { isDevMode, devWarn } from '../../base/dev-warn.js';
import { notProduction } from './rating-constants.js';
import { html, svg, nothing, type SVGTemplateResult } from 'lit';
import { getRatingHost } from './rating-host.js';
import { RatingBaseInteraction } from './rating-base-interaction.js';

/** Template of the rating. */
export abstract class RatingBaseRender extends RatingBaseInteraction {
  /** Renders the rating stars and its accessible value. @exception default-path */
  protected override render() {
    const host = getRatingHost(this);
    const max = host.scale;
    const value = this.getValue();
    const shown = host.hover ?? value;
    const icon =
      icons[
        enumOr(host.icon, ['star', 'heart', 'circle', 'thumb'] as const, 'star')
      ];
    const named = host.groupName();
    const name = named || host.message('ratingField');
    this.handleAccessibleName(named);
    const items = this.renderItems(shown, max, icon);
    const direction = this.resolvedDirection;
    return html`<div
      class="base"
      part="base container"
      dir=${direction}
      data-density=${host.effectiveDensity}
      data-theme-resolved=${host.resolvedTheme}
      ?data-unstyled=${host.unstyled}
      ?data-war-hovering=${host.hover !== null}
      role="slider"
      tabindex=${host.disabled ? -1 : 0}
      aria-label=${name}
      aria-valuemin="0"
      aria-valuemax=${max}
      aria-valuenow=${value}
      aria-valuetext=${host.valueText(value, max)}
      aria-readonly=${host.readonly ? 'true' : nothing}
      aria-required=${host.required ? 'true' : nothing}
      aria-invalid=${host.invalid ? 'true' : nothing}
      ?data-invalid=${host.invalid}
      ?data-hovering=${host.hover !== null}
      aria-disabled=${host.disabled ? 'true' : nothing}
      data-size=${enumOr(host.size, WAR_SIZES, 'md')}
      data-dir=${direction}
      ?data-keep-motion=${!this.resolvedRespectReducedMotion}
      data-motion=${this.motionReduced ? 'reduce' : 'full'}
      data-interactive=${String(host.interactive)}
      ?data-disabled=${host.disabled}
      @keydown=${(event: KeyboardEvent) => host.handleStarKey(event)}
      @pointerleave=${() => host.setHover(null)}
    >
      <span class="items" part="group">${items}</span>
      <slot name="icon" @slotchange=${() => host.refreshIcon()}></slot>
      ${this.renderFeature('readout', shown, max)}
    </div>`;
  }

  /** Warns once in development when the group has no accessible name. @exception default-path */
  private handleAccessibleName(named: string): void {
    const host = getRatingHost(this);
    if (!named && host.interactive) {
      if (!host.warnedName && isDevMode() && notProduction()) {
        host.warnedName = true;
        devWarn(
          'war-rating',
          'no accessible name: set label, aria-label or aria-labelledby.',
        );
      }
    } else host.warnedName = false;
  }

  /** Renders one icon layer, from the custom icon or the preset. @exception default-path */
  private renderGlyph(on: boolean, icon: SVGTemplateResult) {
    const custom = getRatingHost(this).customIcon;
    return custom
      ? html`<span
          class="glyph ${on ? 'on' : 'off'}"
          part="icon"
          aria-hidden="true"
          >${custom.cloneNode(true)}</span
        >`
      : svg`<svg class=${on ? 'on' : 'off'} part="icon" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`;
  }

  /** Renders the rating steps with their fill, label and pointer handlers. @exception default-path */
  private renderItems(shown: number, max: number, icon: SVGTemplateResult) {
    const host = getRatingHost(this);
    return Array.from({ length: max }, (_, i) => {
      const filled = Math.min(1, Math.max(0, shown - i));
      const fill = filled >= 1 ? 'full' : filled > 0 ? 'half' : 'none';
      return html`<span
        class="item"
        part=${fill === 'none' ? 'item item-inactive' : 'item item-active'}
        data-fill=${fill}
        ?data-unstyled=${host.unstyled}
        data-label=${
          host.customLabel(i + 1, max) ||
          host.message('ratingValue', {
            value: host.num(i + 1),
            max: host.num(max),
          })
        }
        @pointermove=${(event: MouseEvent) => host.onPointerMove(i + 1, event)}
        @click=${(event: MouseEvent) => host.handleStarClick(i + 1, event)}
        >${this.renderGlyph(false, icon)}${this.renderGlyph(true, icon)}</span
      >`;
    });
  }
}
