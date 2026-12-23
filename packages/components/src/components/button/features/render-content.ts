/** Custom content (`renderContent`): replaces the default content with the caller's template. */
import { isButtonBusy, isHardDisabled } from '../button-host.js';
import { getRawLabelText } from '../button-name.js';
import type { WarButton } from '../war-button.js';

/** Renders the caller's content with the current button context. */
export function render(host: WarButton): unknown {
  return host.renderContent?.({
    label: host.label.trim() || getRawLabelText(host),
    pressed: host.pressed,
    loading: isButtonBusy(host),
    disabled: isHardDisabled(host),
    badge: host.badge,
  });
}
