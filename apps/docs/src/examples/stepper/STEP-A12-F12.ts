import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F12',
  'Thrash-Free Step Transitions',
  'Transitions animate transform and opacity only.',
  {
    attributes: [['transition', 'slide']],
    setup: ({ s, log, button }) => {
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        const running = s
          .shadowRoot!.querySelector('.panel:not([hidden])')!
          .getAnimations();
        log(
          running
            .flatMap((a) =>
              (a.effect as KeyframeEffect)
                .getKeyframes()
                .flatMap((k) => Object.keys(k)),
            )
            .filter(
              (k) =>
                !['offset', 'easing', 'composite', 'computedOffset'].includes(
                  k,
                ),
            ),
        );
      });
    },
    code: "button('Next', async () => { await s.next(); await s.updateComplete; const running = s.shadowRoot!.querySelector('.panel:not([hidden])')!.getAnimations(); log(running.flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k))).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k))); });",
  },
);
