/**
 * Description (`description`, `description-placement`, `describe-description`):
 * `aria-description`, or a visible or hidden part linked by `aria-describedby`.
 */
import { css, html, nothing } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonBase, getButtonId, syncDescribedBy } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='description'] {
      font-size: var(--war-font-size-xs);
      opacity: 0.85;
    }
    :host([description-placement='below']) [part='base'] {
      block-size: auto;
    }
  }
`;

/** Renders the description below the label. */
export function render(host: WarButton): unknown {
  if (host.descriptionPlacement !== 'below' || !host.description) return nothing;
  return html`<span
    part="description"
    id=${`${getButtonId(host)}-desc`}
    data-describes=${host.describeDescription ? '2' : nothing}
    >${host.description}</span
  >`;
}

/** Writes `aria-description` and the description link. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'label');
  return {
    updated() {
      const base = getButtonBase(host);
      setAttributeValue(
        base,
        'aria-description',
        base?.localName === 'a' || host.descriptionPlacement
          ? undefined
          : host.description?.trim(),
      );
      syncDescribedBy(host);
    },
  };
}
