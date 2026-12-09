import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F01',
  title: 'Role and accessible name',
  expectedBehavior: 'The readout shows the computed name and description.',
  controls: [],
  attributes: () => [['label', 'Verification code']],
  setup: (el, { say, button }) => {
    const read = () => {
      const base = el.shadowRoot?.querySelector('[part=base]');
      say(`${base?.getAttribute('aria-label')}: ${el.describe()}`);
    };
    button('Read name', read);
    button('Rename', () => {
      el.label = 'Bank code';
      setTimeout(read);
    });
  },
});
