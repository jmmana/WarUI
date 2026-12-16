/** Icon loader (`iconLoader`): fetches the path data of icon names not registered yet. */
import { css } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent } from '../button-host.js';
import { hasButtonIcon, registerButtonIcons } from '../button-icons.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='icon'][data-icon-pending] {
      inline-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      block-size: var(
        --war-button-icon-size,
        var(--_btn-size-icon-size, 1.125rem)
      );
      display: inline-block;
      flex-shrink: 0;
    }
  }
`;

const REQUESTED = new WeakMap<WarButton, Set<string>>();

/** True while a named icon waits for the loader. */
export function isIconPending(host: WarButton, name: string): boolean {
  return Boolean(host.iconLoader) && !hasButtonIcon(name);
}

/** Asks the loader for an icon once, after the pending frame. */
export function loadIcon(host: WarButton, name: string): void {
  if (!isIconPending(host, name)) return;
  let requested = REQUESTED.get(host);
  if (!requested) REQUESTED.set(host, (requested = new Set()));
  if (requested.has(name)) return;
  requested.add(name);
  // Asked after the pending frame: `updateComplete` of a component with
  // features takes a few more microtasks than a plain element.
  setTimeout(() => {
    host.iconLoader?.(name).then(
      (path) => {
        registerButtonIcons({ [name]: path });
        host.requestUpdate();
      },
      (error: unknown) => emitButtonEvent(host, 'icon-error', { name, error }),
    );
  }, 0);
}

/** Loads the icon feature that asks for icons. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'icon');
  return {};
}
