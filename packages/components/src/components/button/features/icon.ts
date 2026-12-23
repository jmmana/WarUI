/**
 * Named icons (`icon` with `icon-position`, `icon-start`, `icon-end`,
 * `start-icon`, `icon-label`, `icon-decorative`, `icon-mirror`).
 */
import { css, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  featureModule,
  type WarFeatureController,
} from '../../../base/features.js';
import { hasSlottedChild } from '../../../functions/dom/has-slotted-child.js';
import { renderButtonStartGraphic } from '../button-icons.js';
import type { WarButton } from '../war-button.js';
import type * as IconLoader from './icon-loader.js';
import type * as IconStates from './icon-states.js';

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

    [part='icon'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-icon-size, 1em);
      block-size: var(--war-button-icon-size, 1em);
    }
    [part='base'][data-dir='rtl'] [data-icon-mirror] {
      transform: scaleX(-1);
    }
  }
`;

/** True when an avatar, image or sprite takes the start position. */
export function hasStartMedia(host: WarButton): boolean {
  return Boolean(
    host.avatarName !== undefined ||
      host.avatarSrc ||
      host.imageSrc ||
      host.iconSprite,
  );
}

/** The icon name of the start or end position. */
export function getIconName(
  host: WarButton,
  position: 'start' | 'end',
): string | undefined {
  const atEnd = host.iconPosition === 'end';
  if (position === 'end') return host.iconEnd ?? (atEnd ? host.icon : undefined);
  return (
    featureModule<typeof IconStates>(host, 'iconStates')?.getStateIcon(host) ??
    host.iconStart ??
    host.startIcon ??
    (atEnd ? undefined : host.icon)
  );
}

/** Renders the start or end icon, with the intent icon as the start fallback. */
export function render(host: WarButton, position: 'start' | 'end'): unknown {
  if (
    position === 'start' &&
    (hasStartMedia(host) || hasSlottedChild(host, 'start'))
  )
    return nothing;
  const name = getIconName(host, position);
  const loader = featureModule<typeof IconLoader>(host, 'iconLoader');
  const pending = Boolean(name && loader?.isIconPending(host, name));
  if (name) loader?.loadIcon(host, name);
  const graphic = renderButtonStartGraphic(
    pending ? undefined : name,
    position === 'start' && host.intentIcon && !pending,
    host.resolvedIntent,
  );
  if (!name || (graphic === nothing && !pending)) return graphic;
  const decorative = host.iconDecorative;
  return html`<span
    part="icon"
    data-icon=${name}
    ?data-icon-pending=${pending}
    ?data-icon-mirror=${host.iconMirror}
    role=${ifDefined(decorative ? undefined : 'img')}
    aria-label=${ifDefined(decorative ? undefined : host.iconLabel)}
    aria-hidden=${ifDefined(decorative ? 'true' : undefined)}
    >${graphic}</span
  >`;
}

/** No per-host work: the icons render through the template. */
export function createController(): WarFeatureController {
  return {};
}
