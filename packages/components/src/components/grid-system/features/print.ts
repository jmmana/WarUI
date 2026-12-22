/** `print-columns`: the print-only rule. */
import { html, nothing } from 'lit';
import { getGridSystemHost } from '../grid-system-host.js';
import type { WarGridSystem } from '../war-grid-system.js';

/** Renders the print column rule. */
export function render(element: WarGridSystem): unknown {
  const host = getGridSystemHost(element);
  return host.printColumns > 0
    ? html`<style nonce=${element.nonce || nothing}>
        @media print {
          .grid {
            grid-template-columns: repeat(${host.printColumns}, 1fr) !important;
          }
        }
      </style>`
    : nothing;
}
