import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F02',
  title: 'Translatable strings',
  expectedBehavior: 'Replaced texts appear; missing keys fall back.',
  controls: [],
  attributes: () => [
    ['state', 'error'],
    ['value', '123'],
  ],
  setup: (el, { button }) => {
    button('Translate', () => (el.messages = { pinWrong: 'Code incorrect.' }));
    button('Default', () => (el.messages = {}));
  },
});
