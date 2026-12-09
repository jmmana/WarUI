import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F06',
  title: 'Numbering systems and digits',
  description:
    'Digits display in the numbering system you choose while the value and events stay plain numbers; typed digits are normalised.',
  expectedBehavior: 'Pick a digit system: digits change, `value` stays 1234.5.',
  controls: [
    choice('system', 'Digits', 'arab', ['latn', 'arab', 'deva', 'beng']),
  ],
  render(target, { system }) {
    const { button, tip } = demo(target);
    tip(button('Total'), {
      value: 1234.5,
      locale: 'en',
      numberingSystem: String(system),
      open: true,
    });
  },
  source: '<button>Total</button>',
  attributes: [
    ['value', '1234.5'],
    ['numbering-system', 'arab'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'numbering-system',
      type: 'string',
      description: 'Digits to display, such as arab or deva; data stays plain.',
    },
  ],
});
