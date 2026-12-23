import type { WarFeatures } from '../../base/features.js';

/** Lazy feature entries for the button loading, disabled, click, press and form behaviour. */
export const interactionFeatures: WarFeatures = {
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
};
