import type { WarFeatures } from '../../base/features.js';

/** Lazy feature entries for the button visual look: variants, colours, themes and motion. */
export const appearanceFeatures: WarFeatures = {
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
};
