/** Status dot (`dot`: `info`, `success`, `warning`, `danger`; `dot-label`). */
import { css, html, nothing } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getExplicitName } from '../button-name.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='dot'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-dot-size, 0.5rem);
      block-size: var(--war-button-dot-size, 0.5rem);
      border-radius: 50%;
      background: var(--war-color-primary);
    }
    [part='dot'][data-placement='corner'] {
      position: absolute;
      inset-block-start: -0.5em;
      inset-inline-end: -0.5em;
      z-index: 1;
    }
    [part='dot'][data-status='success'] {
      background: var(--war-color-success);
    }
    [part='dot'][data-status='warning'] {
      background: var(--war-color-warning);
    }
    [part='dot'][data-status='danger'] {
      background: var(--war-color-danger);
    }
    @media (forced-colors: active) {
      [part='dot'] {
        outline: 2px solid CanvasText;
      }
    }
  }
`;

/** Renders the dot, with its label when the button has no explicit name. */
export function render(host: WarButton): unknown {
  if (!host.dot) return nothing;
  return html`<span
      part="dot"
      aria-hidden="true"
      data-status=${host.dot}
      data-placement=${host.iconOnly ? 'corner' : 'inline'}
    ></span
    >${host.dotLabel && !getExplicitName(host)
      ? html`<span class="sr-only">${host.dotLabel}</span>`
      : nothing}`;
}

/** Loads the label feature that adds the dot label to the accessible name. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'label');
  return {};
}
