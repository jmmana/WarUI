/**
 * ImageViewer auxiliary panels: permissions & share info, EXIF metadata list,
 * duplicate groups, diagnostics, info drawer, and selection/rating/comment marks.
 * Roadmap IDs: IMAG2-A03-F05, IMAG2-A04-F01, IMAG2-A05-F06, IMAG2-A06-F05, IMAG2-A11-F12.
 */
import { html, nothing } from 'lit';
import type {
  WarImageViewer,
  WarImageViewerItem,
} from '../war-image-viewer.js';
import type { ImageViewerInternals } from './internals.js';

const internal = (host: WarImageViewer) =>
  host as unknown as ImageViewerInternals;

function renderMarks(host: WarImageViewer, item: WarImageViewerItem) {
  const self = internal(host);
  const mark = host.marks[item.src] ?? {};
  return html`<div class="marks" part="marks">
    <button
      type="button"
      aria-pressed=${Boolean(mark.selected)}
      @click=${() => self.mark({ selected: !mark.selected })}
    >
      ${self.text('viewerSelect')}
    </button>
    <button
      type="button"
      aria-pressed=${Boolean(mark.favorite)}
      @click=${() => self.mark({ favorite: !mark.favorite })}
    >
      ${self.text('viewerFavorite')}
    </button>
    ${[1, 2, 3, 4, 5].map(
      (n) =>
        html`<button
          type="button"
          aria-label=${self.text('viewerRate', { value: n })}
          @click=${() => self.mark({ rating: n })}
        >
          ${n <= (mark.rating ?? 0) ? '★' : '☆'}
        </button>`,
    )}
    <button type="button" @click=${() => self.mark({ deleted: true })}>
      ${self.text('viewerDelete')}
    </button>
    <input
      part="comment"
      aria-label=${self.text('viewerComment')}
      placeholder=${self.text('viewerComment')}
      @change=${(e: Event) => {
        const input = e.target as HTMLInputElement;
        if (input.value)
          self.mark({ comments: [...(mark.comments ?? []), input.value] });
        input.value = '';
      }}
    />
    ${(mark.comments ?? []).map((c) => html`<q>${self.isolate(c)}</q>`)}
  </div>`;
}

export function render(host: WarImageViewer, slot?: string) {
  const self = internal(host);
  const item = self.current;
  if (!item) return nothing;
  if (slot === 'marks') {
    return host.editable ? renderMarks(host, item) : nothing;
  }
  if (slot === 'info') {
    if (!host.info) return nothing;
    return html`<dl part="info">
      ${Object.entries({
        ...(item.alt ? { name: item.alt } : {}),
        ...(item.date ? { date: self.format(new Date(item.date)) } : {}),
        ...(item.tags ? { tags: item.tags.join(', ') } : {}),
        ...item.meta,
      }).map(
        ([key, value]) =>
          html`<dt>${key}</dt>
            <dd>${self.isolate(value)}</dd>`,
      )}
    </dl>`;
  }
  const allowed = host.permissions;
  const expired =
    host.shareInfo?.expires && new Date(host.shareInfo.expires) < new Date();
  const off = allowed
    ? (['download', 'print', 'share', 'edit'] as const).filter(
        (k) => allowed[k] === false,
      )
    : [];
  return html`
    ${
      allowed || host.shareInfo
        ? html`<p part="permissions" id="permission-note" role="status">
            ${off.length ? `View only: ${off.join(', ')} off.` : 'Full access.'}
            ${host.shareInfo?.url ? html`<a href=${host.shareInfo.url}>${host.shareInfo.url}</a>` : nothing}
            ${host.shareInfo?.expires ? (expired ? ' Link expired.' : ` Link expires ${host.shareInfo.expires}.`) : nothing}
          </p>`
        : nothing
    }
    ${
      host.metadataFields && self.metadata
        ? html`<dl part="metadata" aria-label="Metadata">
            ${
              self.metadata.length
                ? self.metadata.map(
                    ([k, v]) =>
                      html`<dt>${k}</dt>
                        <dd>${v}</dd>`,
                  )
                : html`<dd>No metadata</dd>`
            }
          </dl>`
        : nothing
    }
    ${
      self.duplicateGroups
        ? html`<ul part="duplicates" aria-label="Similar images">
            ${
              self.duplicateGroups.length
                ? self.duplicateGroups.map(
                    (g) => html`<li>${g.length} similar: ${g.join(', ')}</li>`,
                  )
                : html`<li>No duplicates found</li>`
            }
          </ul>`
        : nothing
    }
    ${
      host.diagnosticsPanel
        ? html`<details part="diagnostics">
            <summary>Diagnostics (local only)</summary>
            <pre>${JSON.stringify(self.diagnostics(), null, 1)}</pre>
          </details>`
        : nothing
    }
  `;
}
