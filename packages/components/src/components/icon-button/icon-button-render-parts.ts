import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { pseudoLocalize } from './icon-button-i18n.js';
import { styleMap } from 'lit/directives/style-map.js';
import { joinParts } from './icon-button-a11y.js';
import { parseIconSize, safeBackground } from './icon-button-constants.js';
import { safeHref } from './icon-sanitizer.js';
import type { IconButtonHost } from './icon-button-host.js';

/** The pieces render() computes once and both the link and button templates use. */
export interface RenderPieces {
  baseStyle: ReturnType<typeof styleMap>;
  ariaLabel: string | undefined;
  title: string | undefined;
  describedBy: string | undefined;
  stateKind: string | undefined;
  position: string | undefined;
  contents: TemplateResult;
}

/** Computes the aria-describedby ids for the reason, tooltip and description nodes. @exception default-path */
export function computeDescribedBy(
  host: IconButtonHost,
  reason: string,
  tipText: string,
): string | undefined {
  return (
    [
      reason ? 'reason' : '',
      tipText ? 'tip' : '',
      host.description || host.itemCount || host.toggle ? 'desc' : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined
  );
}

/** Computes the text announced by the polite status region. @exception default-path */
export function computeLiveText(host: IconButtonHost, confirmText: string): string {
  if (confirmText) return confirmText;
  if (host.feedback === 'success') return host.t('iconButtonDone');
  if (host.feedback === 'error') return host.t('iconButtonFailed');
  return host.liveText;
}

/** Renders the hidden description, tooltip and alt-text nodes. @exception default-path */
export function renderA11yNodes(
  host: IconButtonHost,
  tipText: string,
  tipVisible: boolean,
): TemplateResult {
  const extra = joinParts([
    host.toggle &&
      host.t(
        host.active ? 'iconButtonStatePressed' : 'iconButtonStateNotPressed',
      ),
    host.itemPosition && host.itemCount
      ? host.t('iconButtonPosition', {
          position: host.itemPosition,
          size: host.itemCount,
        })
      : undefined,
    String(host.description ?? ''),
  ]);
  return html`<span id="desc" class="sr">${extra}</span>${
      tipText || host.querySelector(':scope > [slot="tooltip"]')
        ? html`<span id="tip" part="tip" role="tooltip" ?hidden=${!tipVisible}
            ><slot name="tooltip">${tipText}</slot></span
          >`
        : nothing
    }${
      host.textAlt
        ? html`<span
            part="text-alt"
            class=${host.textAlt === 'sr' ? 'sr' : ''}
            >${host.describe()}</span
          >`
        : nothing
    }`;
}

/** Renders the inner content: indicator, icon, state glyph, caret, label and empty slot. @exception default-path */
export function renderContents(
  host: IconButtonHost,
  label: string,
  textVisible: boolean,
  stateKind: string | undefined,
): TemplateResult {
  const extras = html`${
    host.indicator && host.active
      ? html`<span
          part="indicator"
          data-style=${host.indicator === 'fill' ? 'fill' : 'bar'}
          aria-hidden="true"
        ></span>`
      : nothing
  }`;
  const stateGlyph = stateKind
    ? html`<span part="state" data-kind=${stateKind} aria-hidden="true"
        >${stateKind === 'success' ? '\u2713' : stateKind === 'error' ? '\u2717' : nothing}</span
      >`
    : nothing;
  return html`${extras}${host.renderIcon()}${stateGlyph}${host.menu ? html`<span part="caret" aria-hidden="true"></span>` : nothing}${
    textVisible
      ? html`<span
          part="label"
          data-bidi=${ifDefined(host.bidi === 'none' ? undefined : host.bidi)}
          >${host.pseudoLocale ? pseudoLocalize(label) : label}</span
        >`
      : nothing
  }${
    !(host.icon || host.image || host.hasSlotted || label) &&
    host.querySelector(':scope > [slot="empty"]')
      ? html`<slot name="empty"></slot>`
      : nothing
  }`;
}

/** Renders the anchor form of the base (used when href is set). */
export function renderLinkBase(host: IconButtonHost, p: RenderPieces): TemplateResult {
  const href = host.hardDisabled ? undefined : safeHref(host.href);
  return html`<a
        part="base"
        href=${ifDefined(href)}
        target=${ifDefined(host.target)}
        rel=${ifDefined(host.rel ?? (host.target === '_blank' ? 'noopener' : undefined))}
        role=${ifDefined(href === undefined ? 'link' : undefined)}
        tabindex=${ifDefined(host.hardDisabled || host.tabStop === 'none' ? -1 : undefined)}
        aria-disabled=${String(host.hardDisabled)}
        aria-busy=${ifDefined(host.busy ? 'true' : undefined)}
        aria-describedby=${ifDefined(p.describedBy)}
        data-state=${ifDefined(p.stateKind)}
        aria-label=${ifDefined(p.ariaLabel)}
        title=${ifDefined(p.title)}
        data-label=${ifDefined(p.position)}
        style=${p.baseStyle}
        @click=${host.handleClick}
        >${p.contents}</a
      >`;
}

/** Computes the label, title, style, state and contents shared by the link and button bases. @exception default-path */
export function computePieces(
  host: IconButtonHost,
  label: string,
  textVisible: boolean,
  reason: string,
): RenderPieces {
  const badge = String(host.badge ?? '').trim();
  const spoken =
    badge && badge !== 'dot' && label ? `${label}, ${host.badgeText}` : label;
  const tipText = String(host.tooltip ?? '').trim();
  const shortcutText = String(host.shortcut ?? '').trim();
  const baseTitle = tipText ? undefined : !textVisible && label ? label : undefined;
  const stateKind = host.busy ? 'loading' : host.feedback ? host.feedback : undefined;
  return {
    baseStyle: styleMap({
      background: safeBackground(host.background),
      '--war-icon-button-icon-size': parseIconSize(host.iconSize),
    }),
    ariaLabel: spoken || undefined,
    title:
      (host.hardDisabled && String(host.disabledReason ?? '').trim()) ||
      (shortcutText && baseTitle ? `${baseTitle} (${shortcutText})` : baseTitle),
    describedBy: computeDescribedBy(host, reason, tipText),
    stateKind,
    position: textVisible ? host.labelPosition : undefined,
    contents: renderContents(host, label, textVisible, stateKind),
  };
}
