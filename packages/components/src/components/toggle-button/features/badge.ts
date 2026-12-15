/** The count badge. */
import { css, html, nothing } from 'lit';
import type { WarToggleButton } from '../war-toggle-button.js';
import { formatToggleCount } from '../toggle-button-intl.js';
import type { ToggleButtonInternals } from './internals.js';

export const styles = css`
  [part='badge'] {
    flex: none;
    min-inline-size: 1.4em;
    padding-inline: 0.4em;
    border-radius: 999px;
    text-align: center;
    font-size: 0.8em;
    background: var(
      --war-color-surface-variant,
      color-mix(in srgb, currentColor 20%, transparent)
    );
    color: inherit;
  }
  [part='badge'][data-variant='accent'] {
    background: var(--war-color-danger);
    color: var(--war-color-on-danger);
  }
  [part='badge'][data-variant='subtle'] {
    background: transparent;
    border: 1px solid currentColor;
  }
  [part='badge'] {
    display: inline-flex;
    align-items: center;
    align-self: center;
  }
`;

export function render(host: WarToggleButton) {
  const h = host as unknown as ToggleButtonInternals;
  const badge = formatToggleCount(h.badge, h.effectiveLocale);
  const variant = ['accent', 'subtle'].includes(String(h.badgeVariant))
    ? String(h.badgeVariant)
    : 'default';
  return badge
    ? html`<span part="badge" data-variant=${variant}>${badge}</span>`
    : nothing;
}
