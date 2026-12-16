/** Icon font classes (`icon-class`): a light DOM `<i>` in the start slot, so page CSS applies. */
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

const ICONS = new WeakMap<WarButton, HTMLElement>();

/** Replaces the light DOM icon element with one for the current classes. */
export function syncClassIcon(host: WarButton): void {
  ICONS.get(host)?.remove();
  ICONS.delete(host);
  const classes = host.iconClass?.trim();
  if (!classes) return;
  const icon = host.ownerDocument.createElement('i');
  icon.className = classes;
  icon.slot = 'start';
  icon.setAttribute('aria-hidden', 'true');
  host.append(icon);
  ICONS.set(host, icon);
}

/** Rebuilds the icon element when the classes change. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      if (changed.has('iconClass')) syncClassIcon(host);
    },
  };
}
