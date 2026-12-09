import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F10',
  title: 'Resume Semantics & Remaining-Time Calculation',
  description: 'Several reasons can pause one toast.',
  expectedBehavior:
    'The timer resumes only when every reason is cleared. The log lists the active reasons.',
  code: "store.getPauseReasons(id); // ['hover', 'api']",
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    const report = () =>
      log(
        `reasons: ${store.getPauseReasons('t').join(', ') || 'none'}, ${store.getState('t')}`,
      );
    button('Show toast', () =>
      toast('Pause me twice', { id: 't', duration: 15000 }),
    );
    for (const source of ['api', 'hover'] as const) {
      button(`Pause (${source})`, () => {
        store.pause('t', source);
        report();
      });
      button(`Resume (${source})`, () => {
        store.resume('t', source);
        report();
      });
    }
  },
});
