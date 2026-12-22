import { renderPendingActions } from './card-actions-pending.js';
import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { FLEX_ALIGN, cssLength } from './card-layout.js';
import type { CardHost } from './card-host.js';
import type { CardStateScope } from './card-render-state.js';
import type { CardMediaScope } from './card-render-media.js';
import type { CardTextScope } from './card-render-text.js';
import type { CardHeaderScope } from './card-render-header.js';
import type { CardSlotName } from './card-regions.js';
import { getFallbackRegion } from './card-content-phase-tabs.js';
import { getBodyText } from './card-media-render.js';

/** Skeleton, body, footer and actions regions of the card. */
export function createCardBodyScope(host: CardHost, scope: CardStateScope & CardMediaScope & CardTextScope & CardHeaderScope) {
  const { has, loading, metaInFooter, hasBodyContent, hasFooterContent, declared, hasActions, isEmpty, valign, maxBody, scrollable, bodyOpen, dividers, labelledBy, bLines, clampOn, clampInBody, clampToggle } = scope;
  const { skeleton, lines } = computeLines(host, has);

  const { bodyContent, deferred }: { bodyContent: TemplateResult; deferred: boolean; } = computeBodyContent(host, hasBodyContent, loading, skeleton, clampOn, bLines, has, clampInBody, clampToggle);

  const body =
    loading || hasBodyContent
      ? html`<div
          class="region"
          part="body"
          id=${`${host.uid}-body`}
          ?hidden=${!loading && !bodyOpen && !host.closing}
          ?data-divider=${dividers.has('body')}
          ?data-scroll=${scrollable && !loading}
          data-valign=${ifDefined(valign ?? undefined)}
          style=${ifDefined(
            [
              scrollable && maxBody && `--_max-body:${maxBody}`,
              valign && `--_valign:${FLEX_ALIGN[valign as keyof typeof FLEX_ALIGN]}`,
            ]
              .filter(Boolean)
              .join(';') || undefined,
          )}
          tabindex=${applyIfDefinedForBuildCardBodyScope(scrollable, loading, host)}
          role=${ifDefined(
            scrollable && !loading && host.scrollOverflow
              ? 'region'
              : undefined,
          )}
          aria-label=${ifDefined(
            scrollable && !loading && host.scrollOverflow && !labelledBy
              ? host.label || host.i18n.message('cardBodyScroll')
              : undefined,
          )}
          aria-labelledby=${ifDefined(
            scrollable && !loading && host.scrollOverflow && labelledBy
              ? labelledBy
              : undefined,
          )}
        >
          ${bodyContent}
        </div>`
      : nothing;

  return computeEmptyState(isEmpty, dividers, host, loading, hasFooterContent, has, metaInFooter, hasActions, declared, lines, skeleton, bodyContent, deferred, body);
}

/** Values computed by the body stage of the card render. */
export type CardBodyScope = ReturnType<typeof createCardBodyScope>;

/** Applies if defined for build card body scope for buildCardBodyScope. */
function applyIfDefinedForBuildCardBodyScope(scrollable: boolean, loading: boolean, host: CardHost) {
  return ifDefined(
    scrollable && !loading && host.scrollOverflow
      ? '0'
      : host.focusOnExpand && host.collapsible
        ? '-1'
        : undefined
  );
}

/** Computes lines for buildCardBodyScope. */
function computeLines(host: CardHost, has: (name: CardSlotName) => boolean) {
  const lines = Math.min(
    12,
    Math.max(1, Math.round(host.skeletonLines) || 3)
  );
  const skeleton = has('skeleton')
    ? html`<slot name="skeleton"></slot>`
    : html`${Array.from(
      { length: lines },
      (_, index) => html`<div
            class="bar"
            style=${index === lines - 1 ? 'width:60%' : ''}
          ></div>`
    )}`;
  return { skeleton, lines };
}

/** Computes body content for buildCardBodyScope. */
function computeBodyContent(host: CardHost, hasBodyContent: boolean, loading: boolean, skeleton: TemplateResult | symbol, clampOn: (lines: number) => boolean, bLines: number, has: (name: CardSlotName) => boolean, clampInBody: boolean, clampToggle: (id: string) => TemplateResult | typeof nothing) {
  let bodyContent: TemplateResult;
  const deferred = host.contentPhase === 'deferred' && hasBodyContent;
  if (host.fault?.source === 'content' && hasBodyContent)
    bodyContent = getFallbackRegion(host);
  else if (deferred && !loading)
    bodyContent = html`<div part="deferred" aria-hidden="true"></div>`;
  else if (loading)
    bodyContent = html`<div part="skeleton" aria-hidden="true">
      ${skeleton}
    </div>`;
  else if (hasBodyContent) {
    const columns = Math.min(6, Math.floor(Number(host.bodyColumns)) || 1);
    const columned = columns > 1 && !clampOn(bLines) && bLines === 0;
    const gap = cssLength(host.columnGap);
    const textStyle = [
      clampOn(bLines) && `--_lines:${bLines}`,
      columned && `--_cols:${columns}`,
      columned && gap && `--_col-gap:${gap}`,
    ]
      .filter(Boolean)
      .join(';');
    bodyContent = html`<div
        class=${clampOn(bLines) ? 'text clamp' : 'text'}
        style=${ifDefined(textStyle || undefined)}
        ?data-columns=${columned}
        title=${ifDefined(
      host.clampTitle && clampOn(bLines) ? getBodyText(host) : undefined
    )}
      >
        <slot name="body"></slot>${has('body') ? nothing : html`<slot></slot>`}${has('body') || has('default') ? nothing : host.body}
      </div>
      ${clampInBody ? clampToggle(`${host.uid}-body`) : nothing}`;
  } else bodyContent = html``;
  return { bodyContent, deferred };
}

/** Computes empty state for buildCardBodyScope. */
function computeEmptyState(isEmpty: boolean, dividers: Set<string>, host: CardHost, loading: boolean, hasFooterContent: boolean, has: (name: CardSlotName) => boolean, metaInFooter: string | boolean, hasActions: boolean, declared: boolean, lines: number, skeleton: TemplateResult | symbol, bodyContent: TemplateResult, deferred: boolean, body: TemplateResult | symbol) {
  const emptyState = isEmpty
    ? html`<div class="region" ?data-divider=${dividers.has('body')}>
        <div part="empty"><slot name="empty">${host.empty}</slot></div>
      </div>`
    : nothing;

  const footer = !loading && hasFooterContent
    ? host.region(
      'footer',
      dividers,
      html`<slot name="footer"></slot
            >${has('footer') ? nothing : host.footer}${metaInFooter
          ? html`<div part="meta">${host.meta}</div>`
          : nothing}`
    )
    : nothing;

  const actions = !loading && hasActions
    ? host.region(
      'actions',
      dividers,
      html`${declared ? (host.actions?.renderRegion() ?? renderPendingActions(host)) : nothing}
            <div class="slotted" ?inert=${host.busy || host.actionsDisabled}>
              <slot name="actions"></slot>
            </div>`
    )
    : nothing;

  const visibleLabel = host.labelVisible && host.label
    ? html`<div part="label" id=${`${host.uid}-label`}>${host.label}</div>`
    : nothing;
  return { lines, skeleton, bodyContent, deferred, body, emptyState, footer, actions, visibleLabel };
}
