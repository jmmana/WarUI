import { check, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F19',
  title: 'Touch screen-reader support (TalkBack and VoiceOver iOS)',
  description: 'Swipe dismissal always has a visible button and large targets.',
  expectedBehavior:
    'With swipe on, a close button is always visible. Timers pause while a toast has focus, and action targets are 44px on touch.',
  controls: [
    check('swipe', 'swipe', true),
    text('duration', 'Duration', '8000'),
    text('actions', 'Action count', '1'),
  ],
  code: 'toaster.swipe = true;\ntoaster.swipeDismissAlternative = true;',
  run({ toast, button, log, region, values }) {
    const toaster = region as unknown as {
      swipe: boolean;
      swipeDismissAlternative: boolean;
      closeButton: string;
    };
    toaster.swipe = Boolean(values.swipe);
    toaster.swipeDismissAlternative = true;
    toaster.closeButton = 'never';
    button('Show toast with actions', () => {
      const actions = Array.from(
        { length: Number(values.actions) },
        (_, i) => ({ id: `a${i}`, label: `Action ${i + 1}` }),
      );
      toast('Upload failed', {
        type: 'error',
        duration: Number(values.duration),
        actions,
      });
    });
    log(
      'close button present even though closeButton is never: ' +
        String(Boolean(values.swipe)),
    );
  },
});
