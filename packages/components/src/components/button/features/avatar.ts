/** Avatar (`avatar-src`, `avatar-name`): a picture or initials at the start. */
import { css, nothing } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import { renderButtonAvatar } from '../button-content.js';
import { getRawLabelText } from '../button-name.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='avatar'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
      display: inline-grid;
      place-items: center;
      overflow: hidden;
      border-radius: 50%;
      border: 1px solid currentcolor;
      font-size: 0.625em;
    }
    [part='avatar'] img,
    [part='avatar'] svg {
      max-inline-size: 100%;
      max-block-size: 100%;
      object-fit: contain;
    }
    @media (forced-colors: active) {
      [part='avatar'] {
        border-color: CanvasText;
      }
    }
  }
`;

const FAILED = new WeakSet<WarButton>();

/** Renders the avatar; a failed picture falls back to the initials. */
export function render(host: WarButton): unknown {
  if (host.avatarName === undefined && !host.avatarSrc) return nothing;
  return renderButtonAvatar(
    host.avatarSrc,
    host.avatarName ?? getRawLabelText(host),
    FAILED.has(host),
    () => {
      FAILED.add(host);
      host.requestUpdate();
    },
  );
}

/** Retries the picture when its source changes. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      if (changed.has('avatarSrc')) FAILED.delete(host);
    },
  };
}
