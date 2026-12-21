/**
 * Lightbox metadata info panel, locale collation and pseudo-localisation.
 * Roadmap IDs: LBOX-A05-F01, LBOX-A05-F02, LBOX-A05-F03, LBOX-A09-F06.
 */
import { css, html, nothing } from 'lit';
import { pseudoLocalizeText } from '../../../base/pseudo-localize.js';
import type { WarLightbox } from '../war-lightbox.js';
import type { LightboxInternals } from './internals.js';

const internal = (host: WarLightbox) => host as unknown as LightboxInternals;

export const styles = css`
  .panel {
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem 0.75rem;
    inline-size: 15rem;
    overflow: auto;
    flex: none;
  }
  dialog[data-tier='compact'] .panel {
    display: none;
  }
`;

export function pseudoLocalize(text: string): string {
  return pseudoLocalizeText(text, { expand: true, accent: true });
}

/** Renders the info panel. */
export function render(host: WarLightbox) {
  const self = internal(host);
  const item = self.current;
  if (!item || !(self.showInfo ?? host.infoPanel)) return nothing;
  let fields =
    host.infoFields ??
    Object.keys(item).filter((k) =>
      ['title', 'caption', 'date', 'size', 'author', 'price'].includes(k),
    );
  if (host.collator)
    fields = [...fields].sort((a, b) =>
      new Intl.Collator(self.language).compare(a, b),
    );
  return html`<dl class="panel" part="info">
${fields.map((field) => {
      let value = item[field];
      if (field === 'date' && typeof value === 'string')
        value = new Date(value);
      return value === undefined
        ? nothing
        : html`<dt>${field}</dt>
<dd><bdi>${self.format(value)}</bdi></dd>`;
    })}
</dl>`;
}
