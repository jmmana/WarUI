/** SVG sprite icon (`icon-sprite`, for example `/icons.svg#save`) at the start. */
import { css, nothing } from 'lit';
import { renderButtonSvgSprite } from '../button-content.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    svg[part='icon'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
    }
  }
`;

/** Renders the sprite unless an avatar or image takes the start position. */
export function render(host: WarButton): unknown {
  return host.iconSprite &&
    host.avatarName === undefined &&
    !host.avatarSrc &&
    !host.imageSrc
    ? renderButtonSvgSprite(host.iconSprite)
    : nothing;
}
