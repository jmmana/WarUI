import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A11-F12', {
  title: 'Visual regression and diagnostics',
  text: 'Reference states can be applied and diagnostics stay local.',
  async setup({ element, button }) {
    const { radioGroupReferenceStates } = await import('@warlockcode/warui');
    element.value = 'free';
    for (const [name, state] of Object.entries(radioGroupReferenceStates))
      button(name, () => {
        Object.assign(element, state);
      });
    button('Diagnostics', () => element.diagnostics());
  },
});
