/** Rendered element (`as`: `button`, `a`, `div`, `span`) for layouts that need another tag. */
import { html } from 'lit';
import {
  loadFeature,
  renderFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import { isHardDisabled, applyEnumFallback } from '../button-host.js';
import { ELEMENT_TAGS } from '../button-options.js';
import type { WarButton } from '../war-button.js';
import { renderLink } from './href.js';

/** Renders a link for `as="a"` and a focusable `role="button"` for `div` or `span`. */
export function render(
  host: WarButton,
  contents: unknown,
  extras: unknown,
  tail: unknown,
): unknown {
  if (host.as === 'a') return renderLink(host, contents, extras, tail);
  if (host.as !== 'div' && host.as !== 'span') return undefined;
  const tabindex = isHardDisabled(host) && !host.focusableWhenDisabled ? -1 : 0;
  const responsive = renderFeature(host, 'responsive', []);
  const body = html`${contents}${extras}`;
  return host.as === 'div'
    ? html`${responsive}<div part="base" role="button" tabindex=${tabindex} data-variant="solid" data-intent="primary" data-size="md" data-density="comfortable" data-shape="default" data-content-align="center" data-overflow="visible" data-dir="ltr" data-state="idle" data-spinner-placement="start" aria-busy="false" aria-disabled="false">${body}</div>${tail}`
    : html`${responsive}<span part="base" role="button" tabindex=${tabindex} data-variant="solid" data-intent="primary" data-size="md" data-density="comfortable" data-shape="default" data-content-align="center" data-overflow="visible" data-dir="ltr" data-state="idle" data-spinner-placement="start" aria-busy="false" aria-disabled="false">${body}</span>${tail}`;
}

/** Repairs an unknown tag and loads keyboard activation for non-native tags. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'as', ELEMENT_TAGS, undefined);
      if (host.as === 'div' || host.as === 'span' || host.as === 'a')
        void loadFeature(host, 'click');
    },
  };
}
