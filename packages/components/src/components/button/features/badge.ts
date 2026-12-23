/**
 * Count badge (`badge`, `badge-max`, `badge-format`, `badge-label`,
 * `badge-placement`, `hide-when-zero`, `numbering-system`).
 */
import { css, html, nothing } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { formatButtonBadge } from '../button-content.js';
import { getCanonicalLocale } from '../button-intl.js';
import { getExplicitName } from '../button-name.js';
import { getButtonString } from '../button-text.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='badge'] {
      flex: none;
      pointer-events: none;
      min-inline-size: 1.5em;
      padding-inline: 0.375em;
      font-size: var(--war-font-size-xs);
      line-height: 1.5;
      border: 1px solid currentcolor;
      border-radius: 999px;
      font-variant-numeric: tabular-nums;
    }
    [part='badge'][data-placement='corner'] {
      position: absolute;
      inset-block-start: -0.5em;
      inset-inline-end: -0.5em;
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      z-index: 1;
    }
    :host([theme='high-contrast']) [part='badge'] {
      background: Canvas;
      color: CanvasText;
      border-color: CanvasText;
    }
    @media (forced-colors: active) {
      [part='badge'] {
        border-color: CanvasText;
      }
    }
  }
`;

/** The visible and spoken badge text, or undefined when there is no badge. */
export function getBadgeText(
  host: WarButton,
): { visible: string; spoken: string } | undefined {
  const { badge } = host;
  if (badge === undefined || !Number.isFinite(badge)) return undefined;
  if (badge === 0 && host.hideWhenZero) return undefined;
  const { visible, exact } = formatButtonBadge(
    badge,
    host.badgeMax,
    host.badgeFormat === 'compact',
    getCanonicalLocale(host.locale),
    host.numberingSystem,
  );
  const plural = getButtonString(host, 'badgeCount', { count: badge }, true);
  return {
    visible,
    spoken: host.badgeLabel?.replace('{count}', exact) ?? plural ?? exact,
  };
}

/** Renders the badge, with its spoken text when the button has no explicit name. */
export function render(host: WarButton): unknown {
  const text = getBadgeText(host);
  if (!text) return nothing;
  return html`<span
      part="badge"
      aria-hidden="true"
      data-placement=${host.badgePlacement ?? 'inline'}
      >${text.visible}</span
    >${getExplicitName(host)
      ? nothing
      : html`<span class="sr-only">${text.spoken}</span>`}`;
}

/** Loads the label feature that adds the count to the accessible name. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'label');
  return {};
}
