/** WarButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarButton } from './war-button.js';
import * as configProvider from './features/config-provider.js';
import * as state from './features/state.js';
import * as stateChange from './features/state-change.js';
import * as variant from './features/variant.js';
import * as elevation from './features/elevation.js';
import * as underline from './features/underline.js';
import * as intent from './features/intent.js';
import * as theme from './features/theme.js';
import * as inverse from './features/inverse.js';
import * as color from './features/color.js';
import * as dashed from './features/dashed.js';
import * as cta from './features/cta.js';
import * as motion from './features/motion.js';
import * as forcedColors from './features/forced-colors.js';
import * as unstyled from './features/unstyled.js';
import * as forcedState from './features/forced-state.js';
import * as size from './features/size.js';
import * as density from './features/density.js';
import * as shape from './features/shape.js';
import * as fullWidth from './features/full-width.js';
import * as contentAlign from './features/content-align.js';
import * as overflow from './features/overflow.js';
import * as responsive from './features/responsive.js';
import * as iconSize from './features/icon-size.js';
import * as iconGap from './features/icon-gap.js';
import * as fluid from './features/fluid.js';
import * as selfAlign from './features/self-align.js';
import * as minWidth from './features/min-width.js';
import * as textAlign from './features/text-align.js';
import * as iconAlign from './features/icon-align.js';
import * as mirrorIconsInRtl from './features/mirror-icons-in-rtl.js';
import * as hitArea from './features/hit-area.js';
import * as stableWidth from './features/stable-width.js';
import * as truncateTooltip from './features/truncate-tooltip.js';
import * as loading from './features/loading.js';
import * as disabled from './features/disabled.js';
import * as disabledReason from './features/disabled-reason.js';
import * as readOnly from './features/read-only.js';
import * as focusFallback from './features/focus-fallback.js';
import * as click from './features/click.js';
import * as pressEvents from './features/press-events.js';
import * as longPressMs from './features/long-press-ms.js';
import * as holdToConfirmMs from './features/hold-to-confirm-ms.js';
import * as confirmMode from './features/confirm-mode.js';
import * as doubleClickGuard from './features/double-click-guard.js';
import * as throttleMs from './features/throttle-ms.js';
import * as debounceMs from './features/debounce-ms.js';
import * as onBeforeActivate from './features/on-before-activate.js';
import * as haptic from './features/haptic.js';
import * as ripple from './features/ripple.js';
import * as rearmOnReenter from './features/rearm-on-reenter.js';
import * as cooldownMs from './features/cooldown-ms.js';
import * as feedback from './features/feedback.js';
import * as copyText from './features/copy-text.js';
import * as deferAction from './features/defer-action.js';
import * as announceLoaded from './features/announce-loaded.js';
import * as propagation from './features/propagation.js';
import * as type from './features/type.js';
import * as submitGuard from './features/submit-guard.js';
import * as pendingOnSubmit from './features/pending-on-submit.js';
import * as pressed from './features/pressed.js';
import * as hasPopup from './features/has-popup.js';
import * as popupId from './features/popup-id.js';
import * as icon from './features/icon.js';
import * as intentIcon from './features/intent-icon.js';
import * as iconStates from './features/icon-states.js';
import * as iconLoader from './features/icon-loader.js';
import * as iconClass from './features/icon-class.js';
import * as iconSprite from './features/icon-sprite.js';
import * as avatar from './features/avatar.js';
import * as image from './features/image.js';
import * as description from './features/description.js';
import * as shortcut from './features/shortcut.js';
import * as badge from './features/badge.js';
import * as dot from './features/dot.js';
import * as caret from './features/caret.js';
import * as announceChanges from './features/announce-changes.js';
import * as iconOnly from './features/icon-only.js';
import * as newTabIndicator from './features/new-tab-indicator.js';
import * as label from './features/label.js';
import * as isolateLabel from './features/isolate-label.js';
import * as sanitizeBidi from './features/sanitize-bidi.js';
import * as renderContent from './features/render-content.js';
import * as href from './features/href.js';
import * as navigate from './features/navigate.js';
import * as as from './features/as.js';
import * as asChild from './features/as-child.js';
import * as locale from './features/locale.js';
import * as dir from './features/dir.js';
import * as testId from './features/test-id.js';
import * as classes from './features/classes.js';
import * as textOrientation from './features/text-orientation.js';
import * as perfMarks from './features/perf-marks.js';
import * as controlRef from './features/control-ref.js';
import * as development from './features/development.js';

provideFeatures(WarButton, {
  configProvider,
  state,
  stateChange,
  variant,
  elevation,
  underline,
  intent,
  theme,
  inverse,
  color,
  dashed,
  cta,
  motion,
  forcedColors,
  unstyled,
  forcedState,
  size,
  density,
  shape,
  fullWidth,
  contentAlign,
  overflow,
  responsive,
  iconSize,
  iconGap,
  fluid,
  selfAlign,
  minWidth,
  textAlign,
  iconAlign,
  mirrorIconsInRtl,
  hitArea,
  stableWidth,
  truncateTooltip,
  loading,
  disabled,
  disabledReason,
  readOnly,
  focusFallback,
  click,
  pressEvents,
  longPressMs,
  holdToConfirmMs,
  confirmMode,
  doubleClickGuard,
  throttleMs,
  debounceMs,
  onBeforeActivate,
  haptic,
  ripple,
  rearmOnReenter,
  cooldownMs,
  feedback,
  copyText,
  deferAction,
  announceLoaded,
  propagation,
  type,
  submitGuard,
  pendingOnSubmit,
  pressed,
  hasPopup,
  popupId,
  icon,
  intentIcon,
  iconStates,
  iconLoader,
  iconClass,
  iconSprite,
  avatar,
  image,
  description,
  shortcut,
  badge,
  dot,
  caret,
  announceChanges,
  iconOnly,
  newTabIndicator,
  label,
  isolateLabel,
  sanitizeBidi,
  renderContent,
  href,
  navigate,
  as,
  asChild,
  locale,
  dir,
  testId,
  classes,
  textOrientation,
  perfMarks,
  controlRef,
  development,
});

export * from './war-button.js';
