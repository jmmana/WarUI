export const VERSION = '0.0.0';
export { labelWithinShadowRoot } from './base/aria.js';
export {
  FormAssociatedMixin,
  type FormAssociatedControl,
} from './base/form-associated.js';
export { defineWarElement } from './base/registration.js';
export { WarElement } from './base/war-element.js';
export { FocusRestoreController } from './controllers/focus-restore.js';
export { FocusTrapController } from './controllers/focus-trap.js';
export { KeyboardShortcutController } from './controllers/keyboard-shortcut.js';
export {
  RovingTabindexController,
  nextRovingIndex,
  type RovingTabindexOptions,
} from './controllers/roving-tabindex.js';
export { LocalizeController } from './controllers/localize-controller.js';
export {
  OverlayController,
  type OverlayCloseReason,
  type OverlayMode,
  type OverlayOptions,
} from './controllers/overlay/overlay-controller.js';
export {
  WarButton,
  type WarButtonSize,
  type WarButtonType,
  type WarButtonVariant,
} from './components/button/war-button.js';
export {
  WarCommandPalette,
  type WarCommandPaletteOpenChangeDetail,
  type WarCommandPaletteOpenReason,
} from './components/command-palette/war-command-palette.js';
export {
  WarCalendar,
  type RegionContent,
  type RegionName,
  type RegionRenderContext,
  type RegionRenderer,
  type ResolvedWarCalendarOptions,
  type WarCalendarEventMap,
  type WarCalendarOptions,
} from './calendar/war-calendar.js';