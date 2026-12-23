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

/** The border color that tells the kind of a detected change. */
function pickChangeColor(kind: string): string {
  return kind === 'added'
    ? 'var(--war-color-success, currentColor)'
    : kind === 'removed'
      ? 'var(--war-color-danger, currentColor)'
      : kind === 'moved'
        ? 'var(--war-color-info, currentColor)'
        : 'var(--war-color-warning, currentColor)';
}

/** The boxes over the regions the structural change detection found. */
function renderChanges(host: WarImageComparer) {
  const self = internal(host);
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
          borderColor: pickChangeColor(c.kind),
          background: 'transparent',
        })}
        ><small aria-hidden="true">${c.kind}</small></span
      >`,
  );
}

/** The brightness histogram of both images. */
function renderHistogram(host: WarImageComparer) {
  const self = internal(host);
  const hist = self.hist;
  if (!host.showHistogram || !hist) return nothing;
  const top = Math.max(1, ...hist.before, ...hist.after);
  return html`<figure part="histogram">
    <svg
      viewBox="0 0 64 24"
      role="img"
      aria-label="Brightness histogram, before and after"
    >
      ${(['before', 'after'] as const).map(
        (side) =>
          svg`${hist[side].map(
            (n, i) =>
              svg`<rect
                data-side=${side}
                x=${i * 2 + (side === 'after' ? 1 : 0)}
                y=${24 - (n / top) * 24}
                width="1"
                height=${(n / top) * 24}
                fill=${side === 'before' ? 'var(--war-color-info, currentColor)' : 'var(--war-color-warning, currentColor)'}
              />`,
          )}`,
      )}
    </svg>
    <figcaption>Blue before, orange after</figcaption>
  </figure>`;
}

/** The colors sampled under the pointer, with a copy button. */
function renderSampler(host: WarImageComparer) {
  const self = internal(host);
  if (!host.sampleColor) return nothing;
  return html`<div part="sample" role="status" aria-live="polite">
    ${
      self.samples
        ? html`before <code>${self.samples.before}</code> after
            <code>${self.samples.after}</code>
            <button
              type="button"
              @click=${() =>
                void host.ownerDocument.defaultView?.navigator.clipboard
                  ?.writeText(`${self.samples!.before} ${self.samples!.after}`)
                  .catch(() => {})}
            >
              Copy
            </button>`
        : 'Move the pointer over the picture.'
    }
  </div>`;
}

/** The word-level text diff and the score reported by the server. */
function renderDiffSummary(host: WarImageComparer) {
  const self = internal(host);
  return html`${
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
  }${
    host.diffSource?.score !== undefined
      ? html`<p part="server-score" role="status">
          Server diff: ${self.format(host.diffSource.score)}% equal
        </p>`
      : nothing
  }`;
}

export function render(host: WarImageComparer, slot?: string) {
  if (slot === 'changes') return renderChanges(host);
  return html`
    ${renderHistogram(host)} ${renderSampler(host)} ${renderDiffSummary(host)}
  `;
}
