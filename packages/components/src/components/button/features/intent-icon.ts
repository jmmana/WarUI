/** Intent icon (`intent-icon`): the built-in decorative icon of the resolved intent. */
import { css, nothing } from 'lit';
import { featureModule } from '../../../base/features.js';
import { renderButtonStartGraphic } from '../button-icons.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='intent-icon'] {
      inline-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      block-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      font-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      line-height: 1;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }
`;

/** Renders the intent icon unless media or the icon feature takes the start position. */
export function render(host: WarButton): unknown {
  if (
    !host.intentIcon ||
    featureModule(host, 'icon') ||
    host.avatarName !== undefined ||
    host.avatarSrc ||
    host.imageSrc ||
    host.iconSprite
  )
    return nothing;
  return renderButtonStartGraphic(undefined, true, host.resolvedIntent);
}
