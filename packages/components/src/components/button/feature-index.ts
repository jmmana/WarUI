import { defineFeatures, type WarFeatures } from '../../base/features.js';

/**
 * Every lazily loaded function of the button, with the properties, events and
 * context that load it. It is its own chunk: the button core downloads it the
 * first time a trigger fires, so the first load carries none of these loaders.
 */
export const features: WarFeatures = defineFeatures({
  configProvider: {
    props: [],
    context: 'war-config-provider,war-ui-config,[data-war-density]',
    load: () => import('./features/config-provider.js'),
  },
  state: {
    props: ['requestedState'],
    load: () => import('./features/state.js'),
  },
  stateChange: {
    props: [],
    events: ['war-before-state-change', 'war-state-change'],
    load: () => import('./features/state-change.js'),
  },
  variant: {
    props: { variant: undefined, appearance: undefined },
    load: () => import('./features/variant.js'),
  },
  elevation: {
    props: { elevation: 1 },
    load: () => import('./features/elevation.js'),
  },
  underline: {
    props: { underline: 'always' },
    load: () => import('./features/underline.js'),
  },
  intent: {
    props: { intent: undefined, tone: undefined },
    load: () => import('./features/intent.js'),
  },
  theme: {
    props: {
      theme: undefined,
      colorScheme: undefined,
      onThemeChange: undefined,
    },
    events: ['war-theme-change'],
    context: '[data-war-theme],[data-theme],.dark',
    load: () => import('./features/theme.js'),
  },
  inverse: {
    props: { inverse: undefined },
    context: '[data-war-inverse],[data-war-surface],war-card[inverse]',
    load: () => import('./features/inverse.js'),
  },
  color: {
    props: {
      customColor: undefined,
      labelColor: undefined,
      contrastMode: 'auto',
      gradientFrom: undefined,
      gradientTo: undefined,
      gradientAngle: 135,
    },
    load: () => import('./features/color.js'),
  },
  dashed: { props: ['dashed'], load: () => import('./features/dashed.js') },
  cta: {
    props: ['cta', 'attention'],
    load: () => import('./features/cta.js'),
  },
  motion: {
    props: { motion: undefined },
    load: () => import('./features/motion.js'),
  },
  forcedColors: {
    props: ['forcedColors'],
    load: () => import('./features/forced-colors.js'),
  },
  unstyled: {
    props: ['unstyled', 'keepFocusRing'],
    load: () => import('./features/unstyled.js'),
  },
  forcedState: {
    props: { forcedState: undefined },
    load: () => import('./features/forced-state.js'),
  },
  size: { props: ['size'], load: () => import('./features/size.js') },
  density: {
    props: ['density'],
    load: () => import('./features/density.js'),
  },
  shape: { props: ['shape'], load: () => import('./features/shape.js') },
  fullWidth: {
    props: { fullWidth: undefined, block: false },
    load: () => import('./features/full-width.js'),
  },
  contentAlign: {
    props: ['contentAlign'],
    load: () => import('./features/content-align.js'),
  },
  overflow: {
    props: ['overflow', 'maxLines', 'labelLines'],
    load: () => import('./features/overflow.js'),
  },
  responsive: {
    props: { responsive: 'viewport', containerName: undefined },
    load: () => import('./features/responsive.js'),
  },
  iconSize: {
    props: ['iconSize'],
    load: () => import('./features/icon-size.js'),
  },
  iconGap: {
    props: ['iconGap'],
    load: () => import('./features/icon-gap.js'),
  },
  fluid: { props: ['fluid'], load: () => import('./features/fluid.js') },
  selfAlign: {
    props: ['selfAlign'],
    load: () => import('./features/self-align.js'),
  },
  minWidth: {
    props: ['minWidth', 'maxWidth'],
    load: () => import('./features/min-width.js'),
  },
  textAlign: {
    props: ['textAlign'],
    load: () => import('./features/text-align.js'),
  },
  iconAlign: {
    props: { iconAlign: 'center' },
    load: () => import('./features/icon-align.js'),
  },
  mirrorIconsInRtl: {
    props: ['mirrorIconsInRtl'],
    load: () => import('./features/mirror-icons-in-rtl.js'),
  },
  hitArea: {
    props: ['hitArea', 'hitAreaPointer'],
    load: () => import('./features/hit-area.js'),
  },
  stableWidth: {
    props: ['stableWidth'],
    load: () => import('./features/stable-width.js'),
  },
  truncateTooltip: {
    props: ['truncateTooltip'],
    load: () => import('./features/truncate-tooltip.js'),
  },
  loading: {
    props: {
      loading: false,
      labelWhileLoading: undefined,
      loadingText: undefined,
      preserveWidth: true,
      spinnerPlacement: undefined,
      spinnerDelay: 0,
      spinnerMinDuration: 0,
      isPending: false,
    },
    load: () => import('./features/loading.js'),
  },
  disabled: {
    props: {
      disabled: false,
      softDisabled: false,
      focusableWhenDisabled: false,
      isDisabledByForm: false,
    },
    load: () => import('./features/disabled.js'),
  },
  disabledReason: {
    props: ['disabledReason'],
    load: () => import('./features/disabled-reason.js'),
  },
  readOnly: {
    props: ['readOnly'],
    load: () => import('./features/read-only.js'),
  },
  focusFallback: {
    props: ['focusFallback'],
    load: () => import('./features/focus-fallback.js'),
  },
  click: {
    props: { onActivate: undefined, doubleClickGuard: 0, throttleMs: 0 },
    events: ['war-click', 'war-activate'],
    load: () => import('./features/click.js'),
  },
  pressEvents: {
    props: [
      'onPressStart',
      'onPressUp',
      'onPressEnd',
      'onPressCancel',
      'onPressChange',
    ],
    events: [
      'war-press-start',
      'war-press-up',
      'war-press-cancel',
      'war-press-end',
    ],
    load: () => import('./features/press-events.js'),
  },
  longPressMs: {
    props: { longPressMs: 0, onLongPress: undefined },
    events: ['war-long-press'],
    load: () => import('./features/long-press-ms.js'),
  },
  holdToConfirmMs: {
    props: {
      holdToConfirmMs: 0,
      onHoldProgress: undefined,
      onHoldConfirm: undefined,
      onHoldCancel: undefined,
    },
    events: ['war-hold-confirm'],
    load: () => import('./features/hold-to-confirm-ms.js'),
  },
  confirmMode: {
    props: ['confirmMode'],
    load: () => import('./features/confirm-mode.js'),
  },
  debounceMs: {
    props: { debounceMs: 0 },
    load: () => import('./features/debounce-ms.js'),
  },
  onBeforeActivate: {
    props: ['onBeforeActivate', 'onActivateVetoed'],
    events: ['war-activate-vetoed'],
    load: () => import('./features/on-before-activate.js'),
  },
  haptic: { props: ['haptic'], load: () => import('./features/haptic.js') },
  ripple: { props: ['ripple'], load: () => import('./features/ripple.js') },
  rearmOnReenter: {
    props: ['rearmOnReenter'],
    load: () => import('./features/rearm-on-reenter.js'),
  },
  cooldownMs: {
    props: { cooldownMs: 0 },
    load: () => import('./features/cooldown-ms.js'),
  },
  feedback: {
    props: {
      successText: undefined,
      errorText: undefined,
      feedbackDuration: 2000,
    },
    load: () => import('./features/feedback.js'),
  },
  copyText: {
    props: ['copyText'],
    events: ['war-copy', 'war-copyerror'],
    load: () => import('./features/copy-text.js'),
  },
  deferAction: {
    props: ['deferAction'],
    load: () => import('./features/defer-action.js'),
  },
  announceLoaded: {
    props: ['announceLoaded'],
    load: () => import('./features/announce-loaded.js'),
  },
  propagation: {
    props: { propagation: 'bubble' },
    load: () => import('./features/propagation.js'),
  },
  type: {
    props: { type: 'button' },
    context: '[form]',
    load: () => import('./features/type.js'),
  },
  submitGuard: {
    props: ['submitGuard'],
    load: () => import('./features/submit-guard.js'),
  },
  pendingOnSubmit: {
    props: ['pendingOnSubmit'],
    load: () => import('./features/pending-on-submit.js'),
  },
  pressed: {
    props: {
      pressed: undefined,
      toggleable: false,
      selected: undefined,
      controlled: false,
    },
    load: () => import('./features/pressed.js'),
  },
  hasPopup: {
    props: { hasPopup: undefined, expanded: undefined },
    load: () => import('./features/has-popup.js'),
  },
  popupId: {
    props: ['popupId'],
    load: () => import('./features/popup-id.js'),
  },
  icon: {
    props: ['icon', 'iconStart', 'iconEnd', 'startIcon'],
    load: () => import('./features/icon.js'),
  },
  intentIcon: {
    props: ['intentIcon'],
    load: () => import('./features/intent-icon.js'),
  },
  iconStates: {
    props: ['iconStates', 'iconPressed'],
    load: () => import('./features/icon-states.js'),
  },
  iconLoader: {
    props: ['iconLoader'],
    load: () => import('./features/icon-loader.js'),
  },
  iconClass: {
    props: ['iconClass'],
    load: () => import('./features/icon-class.js'),
  },
  iconSprite: {
    props: ['iconSprite'],
    load: () => import('./features/icon-sprite.js'),
  },
  avatar: {
    props: ['avatarSrc', 'avatarName'],
    load: () => import('./features/avatar.js'),
  },
  image: { props: ['imageSrc'], load: () => import('./features/image.js') },
  description: {
    props: ['description', 'descriptionPlacement'],
    load: () => import('./features/description.js'),
  },
  shortcut: {
    props: ['shortcut'],
    load: () => import('./features/shortcut.js'),
  },
  badge: { props: ['badge'], load: () => import('./features/badge.js') },
  dot: { props: ['dot'], load: () => import('./features/dot.js') },
  caret: { props: ['caret'], load: () => import('./features/caret.js') },
  announceChanges: {
    props: ['announceChanges'],
    load: () => import('./features/announce-changes.js'),
  },
  iconOnly: {
    props: ['iconOnly'],
    load: () => import('./features/icon-only.js'),
  },
  newTabIndicator: {
    props: ['newTabIndicator'],
    load: () => import('./features/new-tab-indicator.js'),
  },
  label: {
    props: { label: '', labelWhileLoading: undefined },
    context: '[aria-label],[aria-labelledby]',
    load: () => import('./features/label.js'),
  },
  isolateLabel: {
    props: { isolateLabel: true },
    load: () => import('./features/isolate-label.js'),
  },
  sanitizeBidi: {
    props: { sanitizeBidi: 'off' },
    load: () => import('./features/sanitize-bidi.js'),
  },
  renderContent: {
    props: ['renderContent'],
    load: () => import('./features/render-content.js'),
  },
  href: { props: ['href'], load: () => import('./features/href.js') },
  navigate: {
    props: ['navigate'],
    load: () => import('./features/navigate.js'),
  },
  as: { props: ['as'], load: () => import('./features/as.js') },
  asChild: {
    props: ['asChild'],
    load: () => import('./features/as-child.js'),
  },
  locale: { props: ['locale'], load: () => import('./features/locale.js') },
  dir: {
    props: ['autoDirFromLocale', 'hostDir'],
    context: '[dir]',
    load: () => import('./features/dir.js'),
  },
  testId: { props: ['testId'], load: () => import('./features/test-id.js') },
  classes: {
    props: ['classes'],
    load: () => import('./features/classes.js'),
  },
  textOrientation: {
    props: ['textOrientation'],
    load: () => import('./features/text-orientation.js'),
  },
  perfMarks: {
    props: ['perfMarks'],
    load: () => import('./features/perf-marks.js'),
  },
  controlRef: {
    props: ['controlRef'],
    load: () => import('./features/control-ref.js'),
  },
  development: {
    props: [],
    development: true,
    load: () => import('./features/development.js'),
  },
});
