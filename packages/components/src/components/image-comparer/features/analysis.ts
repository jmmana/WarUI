/**
 * ImageComparer visual analysis UI: brightness histogram, colour sampler,
 * structural change overlays, word text diff, and server diff score.
 * Roadmap IDs: IMAGE-A04-F01, IMAGE-A04-F02, IMAGE-A05-F01, IMAGE-A05-F02, IMAGE-A05-F07, IMAGE-A06-F03.
 */
import { html, nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarImageComparer } from '../war-image-comparer.js';
import type { ImageComparerInternals } from './internals.js';

const internal = (host: WarImageComparer) =>
  host as unknown as ImageComparerInternals;

export function render(host: WarImageComparer, slot?: string) {
  const self = internal(host);
  if (slot === 'changes') {
    if (!self.changes || !host.detect) return nothing;
    return self.changes.map(
      (c) =>
        html`<span
          class="heat change"
          part="change"
          data-kind=${c.kind}
          title=${c.kind}
          style=${styleMap({
            left: `${c.x * 100}%`,
            top: `${c.y * 100}%`,
            width: `${c.width * 100}%`,
            height: `${c.height * 100}%`,
            borderColor:
              c.kind === 'added'
                ? 'var(--war-color-success, currentColor)'
                : c.kind === 'removed'
                  ? 'var(--war-color-danger, currentColor)'
                  : c.kind === 'moved'
                    ? 'var(--war-color-info, currentColor)'
                    : 'var(--war-color-warning, currentColor)',
            background: 'transparent',
          })}
          ><small aria-hidden="true">${c.kind}</small></span
        >`,
    );
  }
  return html`
    ${
      host.showHistogram && self.hist
        ? html`<figure part="histogram">
            <svg
              viewBox="0 0 64 24"
              role="img"
              aria-label="Brightness histogram, before and after"
            >
              ${(['before', 'after'] as const).map((side) => {
                const bins = self.hist![side];
                const top = Math.max(
                  1,
                  ...self.hist!.before,
                  ...self.hist!.after,
                );
                return svg`${bins.map(
                  (n, i) =>
                    svg`<rect
                      data-side=${side}
                      x=${i * 2 + (side === 'after' ? 1 : 0)}
                      y=${24 - (n / top) * 24}
                      width="1"
                      height=${(n / top) * 24}
                      fill=${side === 'before' ? 'var(--war-color-info, currentColor)' : 'var(--war-color-warning, currentColor)'}
                    />`,
                )}`;
              })}
            </svg>
            <figcaption>Blue before, orange after</figcaption>
          </figure>`
        : nothing
    }
    ${
      host.sampleColor
        ? html`<div part="sample" role="status" aria-live="polite">
            ${
              self.samples
                ? html`before <code>${self.samples.before}</code> after
                    <code>${self.samples.after}</code>
                    <button
                      type="button"
                      @click=${() =>
                        void host.ownerDocument.defaultView?.navigator.clipboard
                          ?.writeText(
                            `${self.samples!.before} ${self.samples!.after}`,
                          )
                          .catch(() => {})}
                    >
                      Copy
                    </button>`
                : 'Move the pointer over the picture.'
            }
          </div>`
        : nothing
    }
    ${
      self.textChanges
        ? html`<p part="text-diff" aria-label="Text changes">
            ${self.textChanges.map((c) =>
              c.kind === 'same'
                ? html`${c.text} `
                : c.kind === 'added'
                  ? html`<ins>${c.text}</ins> `
                  : html`<del>${c.text}</del> `,
            )}
          </p>`
        : nothing
    }
    ${
      host.diffSource?.score !== undefined
        ? html`<p part="server-score" role="status">
            Server diff: ${self.format(host.diffSource.score)}% equal
          </p>`
        : nothing
    }
  `;
}
