/**
 * State badge shown beside the label (`showStateBadge`) and, in development,
 * the check for a missing accessible name.
 * Roadmap IDs: TRIS-A04 (state badge).
 */
import { css, html, nothing } from 'lit';
import type { devWarn } from '../../../base/dev-warn.js';
import type { WarFeatureController } from '../../../base/features.js';
import type { WarTriStateCheckbox } from '../war-tri-state-checkbox.js';

export const styles = css`
  [part='badge'] {
    margin-inline-start: 0.5em;
    padding: 0 0.4em;
    border: 1px solid currentColor;
    border-radius: 1em;
    font-size: 0.75em;
  }
`;

/** Renders the state badge when `showStateBadge` is set. */
export function render(host: WarTriStateCheckbox, state: string) {
  return host.showStateBadge
    ? html`<span part="badge">${state}</span>`
    : nothing;
}

/** Creates the controller that checks the name once, after the first update it sees. */
export function createController(
  host: WarTriStateCheckbox,
): WarFeatureController {
  let isChecked = false;
  return {
    hostUpdated() {
      if (isChecked) return;
      isChecked = true;
      const { internals, warn } = host as unknown as {
        internals?: ElementInternals;
        warn: typeof devWarn;
      };
      if (
        !host.label &&
        !host.getAttribute('aria-label') &&
        !host.getAttribute('aria-labelledby') &&
        !internals?.labels?.length
      )
        warn(
          'war-tri-state-checkbox',
          'No accessible name: set label, aria-label, aria-labelledby or a <label for>.',
        );
    },
  };
}
