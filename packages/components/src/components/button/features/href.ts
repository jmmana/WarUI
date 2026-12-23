/**
 * Links (`href` with `target`, `rel`, `download`, `hreflang`, `ping`,
 * `referrerpolicy`, `external`, `current-href`, `active-match`,
 * `current-value`): renders an `<a>` that keeps the button styling.
 */
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  loadFeature,
  renderFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import { isHardDisabled, isSoftDisabled } from '../button-host.js';
import { resolveButtonRel, isButtonRouteActive } from '../button-link.js';
import type { WarButton } from '../war-button.js';

/** The tab order of a link: removed when disabled, focusable when it has no `href`. */
function resolveLinkTabindex(
  host: WarButton,
  disabled: boolean,
  href: string | undefined,
): number | undefined {
  if (disabled && !host.focusableWhenDisabled) return -1;
  return href === undefined ? 0 : undefined;
}

/** Renders the button as a link; disabled links lose their `href`. */
export function renderLink(
  host: WarButton,
  contents: unknown,
  extras: unknown,
  tail: unknown,
): unknown {
  const disabled = isHardDisabled(host);
  const href = disabled || isSoftDisabled(host) ? undefined : host.href || undefined;
  const active = isButtonRouteActive(host.href, host.currentHref, host.activeMatch);
  return html`${renderFeature(host, 'responsive', [])}<a
      part="base"
      data-variant="solid"
      data-intent="primary"
      data-size="md"
      data-density="comfortable"
      data-shape="default"
      data-content-align="center"
      data-overflow="visible"
      data-dir="ltr"
      data-state="idle"
      data-spinner-placement="start"
      aria-busy="false"
      aria-disabled="false"
      href=${ifDefined(href)}
      hreflang=${ifDefined(host.hrefLang)}
      ping=${ifDefined(host.ping)}
      referrerpolicy=${ifDefined(host.referrerPolicy || undefined)}
      aria-current=${ifDefined(active ? host.ariaCurrentValue : undefined)}
      ?data-active=${active}
      target=${ifDefined(host.target)}
      rel=${ifDefined(
        resolveButtonRel(
          host.rel,
          host.target,
          host.href,
          host.external,
          host.ownerDocument.baseURI,
        ),
      )}
      download=${ifDefined(host.download)}
      role=${ifDefined(href === undefined ? 'link' : undefined)}
      tabindex=${ifDefined(resolveLinkTabindex(host, disabled, href))}
      >${contents}${extras}</a
    >${tail}`;
}

/** Renders the link when `href` is set and `as` does not ask for another element. */
export function render(
  host: WarButton,
  contents: unknown,
  extras: unknown,
  tail: unknown,
): unknown {
  return host.href && (host.as === undefined || host.as === 'a')
    ? renderLink(host, contents, extras, tail)
    : undefined;
}

/** Opens the link of an activation that a guard let through later. */
export function openDeferredLink(host: WarButton): void {
  if (host.href !== undefined)
    host.ownerDocument.defaultView?.open(
      host.href,
      host.target ?? '_self',
      'noopener',
    );
}

/** Loads activation, which routes and opens links. */
export function createController(host: WarButton): WarFeatureController {
  if (host.href) void loadFeature(host, 'click');
  return {};
}

