import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { initialsOf, linesOf, safeMediaUrl } from './card-layout.js';
import type { CardHost } from './card-host.js';
import type { CardStateScope } from './card-render-state.js';
import type { CardMediaScope } from './card-render-media.js';
import type { CardSlotName } from './card-regions.js';

/** Line clamping and leading visual of the card. */
export function buildCardTextScope(host: CardHost, scope: CardStateScope & CardMediaScope) {
  const { has, loading, title, hasBodyContent, hasLeading, role, name } = scope;
  const tLines = linesOf(host.titleLines) || linesOf(host.lineClamp);
  const sLines = linesOf(host.lineClamp);
  const bLines = linesOf(host.bodyLines) || linesOf(host.lineClamp);
  const clampOn = (lines: number): boolean =>
    lines > 0 && !host.clampExpanded;
  const clampStyle = (lines: number): string | undefined =>
    clampOn(lines) ? `--_lines:${lines}` : undefined;
  const showClampToggle =
    host.clampExpandable &&
    !loading &&
    (tLines > 0 || sLines > 0 || bLines > 0) &&
    (host.clampExpanded || host.clampOverflow);
  const clampInBody = hasBodyContent;
  const { clampToggle, leadingImage, leading, toggleName } = computeClampToggle(showClampToggle, host, hasLeading, has, title);

  return { tLines, sLines, bLines, clampOn, clampStyle, showClampToggle, clampInBody, clampToggle, leadingImage, leading, toggleName };
}

/** Values computed by the text stage of the card render. */
export type CardTextScope = ReturnType<typeof buildCardTextScope>;

/** Computes clamp toggle for buildCardTextScope. */
function computeClampToggle(showClampToggle: boolean, host: CardHost, hasLeading: boolean, has: (name: CardSlotName) => boolean, title: string) {
  const clampToggle = (id: string): TemplateResult | typeof nothing => showClampToggle
    ? html`<button
          type="button"
          part="clamp-toggle"
          aria-expanded=${host.clampExpanded ? 'true' : 'false'}
          aria-controls=${id}
          @click=${() => {
        host.clampExpanded = !host.clampExpanded;
      } }
        >
          ${host.i18n.message(
        host.clampExpanded ? 'cardShowLess' : 'cardShowMore'
      )}
        </button>`
    : nothing;
  const leadingImage = safeMediaUrl(host.avatar);
  const leading = hasLeading
    ? html`<span
        part="leading"
        role=${ifDefined(host.avatarLabel ? 'img' : undefined)}
        aria-label=${ifDefined(host.avatarLabel || undefined)}
        aria-hidden=${ifDefined(host.avatarLabel ? undefined : 'true')}
        >${has('leading')
        ? html`<slot name="leading"></slot>`
        : host.avatar
          ? leadingImage && !host.avatarFailed
            ? html`<img
                    alt=""
                    src=${leadingImage}
                    @error=${() => {
                host.avatarFailed = true;
              } }
                  />`
            : initialsOf(host.heading) || host.icon
          : host.icon}</span
      >`
    : nothing;

  const toggleName = title
    ? host.i18n.message('cardToggleNamed', { title })
    : host.i18n.message('cardToggle');
  return { clampToggle, leadingImage, leading, toggleName };
}
