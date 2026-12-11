import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A12-F20', 'Deferred Hydration of Inactive Steps', 'Inactive regions attach on first interaction.', {
  setup: ({ s, log, button }) => {
    s.hydration = 'progressive';
    s.hydrateOn = 'interaction';
    s.onHydrated = (detail: { region: string }) => log(`hydrated ${detail.region}`);
    const status = () => log(s.steps.map((step) => `${step.id}:${s.isRegionHydrated(step.id) ? 'on' : 'off'}`).join(' '));
    button('Report regions', status);
    button('Hydrate Address', () => s.hydrateRegion('address'));
  },
  code: "s.hydration = 'progressive'; s.hydrateOn = 'interaction';\ns.onHydrated = (d) => log(d.region);",
});
