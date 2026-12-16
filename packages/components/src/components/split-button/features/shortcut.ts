/**
 * Page shortcut of the primary action and its label.
 * Roadmap IDs: none in source (primaryShortcut, showShortcut, platformOverride).
 */
import { html, nothing } from 'lit';
import {
  matchesShortcut,
  shortcutLabel,
} from '../../dropdown/dropdown-model.js';
import type { WarSplitButton } from '../war-split-button.js';

const isMac = (host: WarSplitButton): boolean =>
  host.platformOverride
    ? host.platformOverride === 'mac'
    : /Mac|iPhone|iPad/.test(navigator.platform);

export function matches(host: WarSplitButton, event: KeyboardEvent): boolean {
  return (
    !!host.primaryShortcut &&
    matchesShortcut(event, host.primaryShortcut, isMac(host))
  );
}

export function render(host: WarSplitButton) {
  return host.showShortcut && host.primaryShortcut
    ? html`<kbd part="shortcut"
        >${shortcutLabel(host.primaryShortcut, isMac(host), host.keyNames)}</kbd
      >`
    : nothing;
}
