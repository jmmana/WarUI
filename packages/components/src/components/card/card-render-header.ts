import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { CardHost } from './card-host.js';
import type { CardStateScope } from './card-render-state.js';
import type { CardMediaScope } from './card-render-media.js';
import type { CardTextScope } from './card-render-text.js';
import { toggleFavourite } from './card-selection-announce.js';

/** Header region of the card. */
export function createCardHeaderScope(host: CardHost, scope: CardStateScope & CardMediaScope & CardTextScope) {
  const { level, customHeader, title, subtitle, metaInHeader, hasLeading, toggleable, headerPresent, bodyOpen, dividers, tLines, sLines, clampOn, clampStyle, clampInBody, clampToggle, leading, toggleName } = scope;
  const header = headerPresent
    ? applyRegion(host, dividers, hasLeading, leading, customHeader, title, level, clampOn, tLines, clampStyle, subtitle, sLines, metaInHeader, clampInBody, clampToggle, toggleable, bodyOpen, toggleName)
    : nothing;

  return { header };
}

/** Values computed by the header stage of the card render. */
export type CardHeaderScope = ReturnType<typeof createCardHeaderScope>;

/** Applies region for buildCardHeaderScope. */
function applyRegion(host: CardHost, dividers: Set<string>, hasLeading: boolean, leading: TemplateResult | symbol, customHeader: boolean, title: string, level: number, clampOn: (lines: number) => boolean, tLines: number, clampStyle: (lines: number) => string | undefined, subtitle: string, sLines: number, metaInHeader: string | boolean, clampInBody: boolean, clampToggle: (id: string) => TemplateResult | typeof nothing, toggleable: boolean, bodyOpen: boolean, toggleName: string) {
  return host.region(
    'header',
    dividers,
    html`<div class="head" ?data-leading=${hasLeading}>
          ${leading}
          <div class="titles">
            ${applyBuildCardHeader(customHeader, title, host, level, clampOn, tLines, clampStyle, subtitle, sLines, metaInHeader, clampInBody, clampToggle)}
          </div>
          ${host.favouritable
        ? html`<button
                  type="button"
                  part="favourite"
                  aria-label=${host.i18n.message(
          host.favourited ? 'cardUnfavourite' : 'cardFavourite'
        )}
                  ?data-on=${host.favourited}
                  ?disabled=${host.disabled}
                  @click=${() => toggleFavourite(host)}
                >
                  <span aria-hidden="true"
                    >${host.favourited ? '★' : '☆'}</span
                  >
                </button>`
        : nothing}
          ${toggleable
        ? html`<button
                  type="button"
                  part="toggle"
                  aria-expanded=${bodyOpen ? 'true' : 'false'}
                  aria-controls=${`${host.uid}-body`}
                  aria-label=${toggleName}
                  @click=${() => host.toggle()}
                >
                  <span aria-hidden="true">▾</span>
                </button>`
        : nothing}
        </div>`
  );
}

/** Applies build card header for buildCardHeaderScope. */
function applyBuildCardHeader(customHeader: boolean, title: string, host: CardHost, level: number, clampOn: (lines: number) => boolean, tLines: number, clampStyle: (lines: number) => string | undefined, subtitle: string, sLines: number, metaInHeader: string | boolean, clampInBody: boolean, clampToggle: (id: string) => TemplateResult | typeof nothing) {
  return customHeader
    ? html`<slot name="header"></slot>`
    : html`${title
        ? html`<div
                          part="title"
                          dir="auto"
                          id=${`${host.uid}-title`}
                          role="heading"
                          aria-level=${level}
                          class=${clampOn(tLines) ? 'clamp' : ''}
                          style=${ifDefined(clampStyle(tLines))}
                          title=${ifDefined(
          host.clampTitle && clampOn(tLines)
            ? title
            : undefined
        )}
                        >
                          ${title}
                        </div>`
        : nothing}
                  ${subtitle
        ? html`<div
                          part="subtitle"
                          dir="auto"
                          class=${clampOn(sLines) ? 'clamp' : ''}
                          style=${ifDefined(clampStyle(sLines))}
                          title=${ifDefined(
          host.clampTitle && clampOn(sLines)
            ? subtitle
            : undefined
        )}
                        >
                          ${subtitle}
                        </div>`
        : nothing}
                  ${metaInHeader
        ? html`<div part="meta">${host.meta}</div>`
        : nothing}${clampInBody ? nothing : clampToggle(`${host.uid}-title`)}`;
}
