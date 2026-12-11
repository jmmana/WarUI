import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A13-F19', 'SSR and Hydration Without Mismatches', 'Deterministic ids and ARIA linkage are present from the first render.', {
  setup: ({ s, log, button }) => {
    s.idPrefix = 'checkout';
    s.initialIndex = 2;
    s.addEventListener('war-hydrated', () => log('hydrated'));
    button('Check ARIA linkage', () => {
      const ok = Array.from(s.shadowRoot?.querySelectorAll('[data-header]') ?? []).every((h) => {
        const id = h.getAttribute('aria-controls');
        return id !== null && s.shadowRoot?.getElementById(id) !== null;
      });
      log(`linkage ${ok ? 'complete' : 'broken'}`);
    });
  },
  code: "s.idPrefix = 'checkout'; s.initialIndex = 2;",
});
