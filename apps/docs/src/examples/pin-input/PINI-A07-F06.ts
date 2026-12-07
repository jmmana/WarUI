import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F06',
  title: 'Numbering systems',
  expectedBehavior: 'Digits show natively while the value stays ASCII.',
  controls: [choice('system', 'Digits', 'arab', ['latn', 'arab', 'deva'])],
  attributes: (v) => [
    ['numbering-system', String(v.system)],
    ['value', '123'],
  ],
  setup: (el, { say, button }) => {
    button('Read value', () => say(el.value));
  },
});
