/** Keyboard shortcut hint (`shortcut`, for example `Mod+S`): `<kbd>` keys and `aria-keyshortcuts`. */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { parseButtonShortcut, renderButtonKbd } from '../button-content.js';
import { getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    kbd {
      font: inherit;
      font-size: var(--war-font-size-xs);
      padding-inline: 0.25em;
      margin-inline-start: 0.125em;
      border: 1px solid currentcolor;
      border-radius: var(--war-radius-sm);
      pointer-events: none;
    }
    @media (forced-colors: active) {
      kbd {
        border-color: CanvasText;
      }
    }
  }
`;

/** Parses the shortcut for this platform. */
export function getShortcut(host: WarButton) {
  return host.shortcut
    ? parseButtonShortcut(
        host.shortcut,
        /Mac|iPhone|iPad/u.test(
          host.ownerDocument.defaultView?.navigator.platform ?? '',
        ),
      )
    : undefined;
}

/** Renders the shortcut keys. */
export function render(host: WarButton): unknown {
  return renderButtonKbd(getShortcut(host));
}

/** Writes `aria-keyshortcuts`. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      setAttributeValue(
        getButtonBase(host),
        'aria-keyshortcuts',
        getShortcut(host)?.aria,
      );
    },
  };
}
