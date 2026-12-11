import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A06-F21', 'SSR and Hydration-Safe Panels', 'Active panel renders immediately, lazy panels are empty shells and no mount animation runs unless requested.', {
  setup: ({ s, log, button }) => {
    s.initialIndex = 1;
    s.lazy = true;
    s.animateOnMount = false;
    s.addEventListener('war-hydrated', () => log('hydrated once'));
    const report = () => {
      const panels = Array.from(s.shadowRoot?.querySelectorAll('[data-panel]') ?? []);
      log(panels.map((p) => `${(p as HTMLElement).dataset.panel}:${p.hasAttribute('hidden') ? 'shell' : 'active'}`).join(' '));
    };
    button('Inspect panels', report);
    button('Toggle animateOnMount', () => {
      s.animateOnMount = !s.animateOnMount;
      log(`animateOnMount=${s.animateOnMount}`);
    });
  },
  code: "s.initialIndex = 1; s.lazy = true; s.animateOnMount = false;\ns.addEventListener('war-hydrated', () => log('hydrated once'));",
});
