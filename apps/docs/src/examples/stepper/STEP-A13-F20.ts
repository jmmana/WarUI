import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A13-F20', 'SSG and Progressive Enhancement', 'Static anchor navigation works before scripts and unknown URLs are clamped.', {
  setup: ({ s, log, button }) => {
    s.noJsFallback = true;
    s.router = { read: () => 'missing', write: (id: string, mode: string) => log(`url ${id} (${mode})`) };
    s.addEventListener('war-error', (e) => log(`error ${(e as CustomEvent).detail.code}`));
    button('Reconcile URL', () => s.fromUrl());
  },
  code: "s.noJsFallback = true;\ns.router = { read: () => 'missing', write };\ns.fromUrl();",
});
