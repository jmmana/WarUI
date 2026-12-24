export const VERSION = '0.0.0';
export { labelWithinShadowRoot } from './base/aria.js';
export {
  FormAssociatedMixin,
  type FormAssociatedControl,
} from './base/form-associated.js';
export {
  WarUITestMode,
  devWarn,
  isDevMode,
  setDevMode,
} from './base/dev-warn.js';
export { syncDecorative, type SemanticRole } from './base/decorative.js';
export { forcedColors, printHidden, reducedMotion } from './base/styles.js';
export { defineWarElement } from './base/registration.js';
export { WarElement } from './base/war-element.js';
export { WarUIConfig, type WarUIConfigValues } from './base/war-ui-config.js';
export { FocusRestoreController } from './controllers/focus-restore.js';
export {
  LiveRegionController,
  type LiveRegionOptions,
  type LiveRegionPoliteness,
} from './controllers/live-region.js';
export { FocusTrapController } from './controllers/focus-trap.js';
export { KeyboardShortcutController } from './controllers/keyboard-shortcut.js';
export {
  ariaKeyShortcuts,
  detectPlatform,
  formatShortcut,
  isApplePlatform,
  parseShortcut,
  resolvePlatform,
  shortcutLabels,
  type ShortcutModifier,
  type WarPlatform,
  type WarPlatformOverride,
} from './controllers/platform.js';
export {
  TriggerController,
  type TriggerBehavior,
  type TriggerOptions,
  type TriggerSource,
} from './controllers/trigger.js';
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
  WarCalendar,
  registerSourceAdapter,
  unregisterSourceAdapter,
  type RegionContent,
  type RegionName,
  type RegionRenderContext,
  type RegionRenderer,
  type ResolvedWarCalendarOptions,
  type WarCalendarEventMap,
  type WarCalendarOptions,
  type EventApi as WarCalendarEvent,
  type EventInput as WarCalendarEventInput,
  type EventSourceInput as WarCalendarEventSource,
} from './calendar/war-calendar.js';
export * from './components.generated.js';
export {
  WarBackToTop,
  type WarBackToTopDirection,
  type WarBackToTopDynamicHeight,
  type WarBackToTopFooterBehavior,
  type WarBackToTopHashHistory,
  type WarBackToTopHashMode,
  type WarBackToTopIcon,
  type WarBackToTopMode,
  type WarBackToTopPosition,
  type WarBackToTopReason,
  type WarBackToTopResponsiveRule,
  type WarBackToTopRestoreMode,
  type WarBackToTopScrollBehavior,
  type WarBackToTopScrollDetail,
  type WarBackToTopScrollResult,
  type WarBackToTopScrollStatus,
  type WarBackToTopTransition,
  type WarBackToTopViewportMode,
  type WarBackToTopVisibilityDetail,
} from './components/back-to-top/war-back-to-top.js';
export {
  WarBadge,
  contrastRatio,
  isValidColor,
  isValidGradient,
  type WarBadgeRibbon,
  type WarBadgeRibbonStyle,
  type WarBadgeShape,
  type WarBadgeSize,
  type WarBadgeStatus,
  type WarBadgeVariant,
} from './components/badge/war-badge.js';
export {
  WarFab,
  parseBadge,
  type WarFabAction,
  type WarFabActionDetail,
  type WarFabAvoidChangeDetail,
  type WarFabClickDetail,
  type WarFabCollapseChangeDetail,
  type WarFabColor,
  type WarFabDialDirection,
  type WarFabDialLayout,
  type WarFabDialTrigger,
  type WarFabLabelMode,
  type WarFabMode,
  type WarFabMoveDetail,
  type WarFabOpenChangeDetail,
  type WarFabOpenReason,
  type WarFabPosition,
  type WarFabResponsiveRule,
  type WarFabSize,
  type WarFabSnap,
  type WarFabTooltipPlacement,
  type WarFabVisibilityChangeDetail,
  type WarFabVisibilityReason,
} from './components/fab/war-fab.js';
export {
  CHIP_KEYMAP,
  WarChip,
  safeUrl,
  type WarChipAnnounceLevel,
  type WarChipKeyBinding,
  type WarChipMotion,
  type WarChipTextAlternative,
  type WarChipShape,
  type WarChipSize,
  type WarChipStatus,
  type WarChipVariant,
} from './components/chip/war-chip.js';
export {
  WarChipGroup,
  type WarChipGroupSelectionMode,
} from './components/chip/war-chip-group.js';
export { WarGridGroupPanel } from './components/grid-group-panel/war-grid-group-panel.js';
export {
  WarAvatar,
  initialsOf,
  type WarAvatarClickDetail,
  type WarAvatarErrorDetail,
  type WarAvatarErrorReason,
  type WarAvatarFallbackKind,
  type WarAvatarPlaceholder,
  type WarAvatarSelectDetail,
  type WarAvatarShape,
  type WarAvatarSize,
  type WarAvatarState,
} from './components/avatar/war-avatar.js';
export {
  colorFromName,
  getInitials,
  parseFocalPoint,
  type AvatarColor,
  type WarAvatarCrossOrigin,
  type WarAvatarReferrerPolicy,
  type WarAvatarResolver,
} from './components/avatar/avatar-helpers.js';
export {
  WarDivider,
  parseLength,
  parseThickness,
  type WarDividerAlign,
  type WarDividerItem,
  type WarDividerCap,
  type WarDividerGradient,
  type WarDividerInset,
  type WarDividerLineStyle,
  type WarDividerOrientation,
  type WarDividerPattern,
  type WarDividerSpacing,
} from './components/divider/war-divider.js';
export {
  inspectDivider,
  type WarDividerSnapshot,
} from './components/divider/testing.js';
export {
  WarEmptyState,
  type WarEmptyStateActionDetail,
  type WarEmptyStateType,
} from './components/empty-state/war-empty-state.js';
export {
  WarCollapse,
  type WarCollapseAlternative,
  type WarCollapseAnimation,
  type WarCollapseAnnounceLevel,
  type WarCollapseItemState,
  type WarCollapseKey,
  type WarCollapseMotion,
  type WarCollapseSize,
  type WarCollapseSource,
  type WarCollapseTextAlternative,
  type WarCollapseToggleDetail,
} from './components/collapse/war-collapse.js';
export {
  WarButtonGroup,
  type WarButtonGroupAction,
  type WarButtonGroupActionContext,
  type WarButtonGroupActionSettled,
  type WarButtonGroupChange,
  type WarButtonGroupChangeSource,
  type WarButtonGroupLimit,
  type WarButtonGroupMenu,
  type WarButtonGroupMenuToggle,
  type WarButtonGroupOverflowChange,
  type WarButtonGroupResponsiveChange,
} from './components/button-group/war-button-group.js';

export {
  WarCountdown,
  type WarCountdownAddDetail,
  type WarCountdownClock,
  type WarCountdownDirection,
  type WarCountdownRepeat,
  type WarCountdownState,
  type WarCountdownStateDetail,
  type WarCountdownTargetDetail,
  type WarCountdownTargetValue,
  type WarCountdownTickDetail,
  type WarCountdownWorkCalendar,
} from './components/countdown/war-countdown.js';
export {
  WarClock,
  type WarClockFace,
  type WarClockHourCycle,
  type WarClockNumerals,
  type WarClockSecondHand,
  type WarClockSize,
  type WarClockTickDetail,
  type WarClockTicks,
  type WarClockZone,
  type WarClockZoneDisplay,
} from './components/clock/war-clock.js';
export {
  WarAvatarGroup,
  type WarAvatarGroupLayout,
  type WarAvatarGroupSelectionMode,
  type WarAvatarGroupSpacing,
} from './components/avatar/war-avatar-group.js';
export {
  WarSwitch,
  type WarSwitchCause,
  type WarSwitchChangeDetail,
  type WarSwitchResolveMode,
  type WarSwitchState,
  type WarSwitchStep,
} from './components/switch/war-switch.js';
