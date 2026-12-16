/** Image content (`image-src`, `image-alt`): a picture at the start, named by its alt text when alone. */
import { css, html, nothing } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getExplicitName, getRawLabelText } from '../button-name.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='image'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
      max-inline-size: 100%;
      max-block-size: 100%;
      object-fit: contain;
    }
  }
`;

/** Renders the image unless an avatar takes the start position. */
export function render(host: WarButton): unknown {
  if (!host.imageSrc || host.avatarName !== undefined || host.avatarSrc)
    return nothing;
  const named = getExplicitName(host) || getRawLabelText(host);
  return html`<img
    part="image"
    src=${host.imageSrc}
    alt=${named ? '' : (host.imageAlt ?? '')}
    draggable="false"
  />`;
}

/** Loads the label feature that names an image-only button. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'label');
  return {};
}
