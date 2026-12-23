import type { WarFeatures } from '../../base/features.js';

/** Lazy feature entries for the button pressed state, icons, labels, links and tooling. */
export const contentFeatures: WarFeatures = {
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
};
