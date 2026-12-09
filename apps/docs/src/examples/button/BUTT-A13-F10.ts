import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F10',
  title: 'Debounced activation',
  description:
    'debounce-ms with debounce-mode controls how often onActivate runs.',
  expectedBehavior: 'Rapid clicks add one run.',
  markup: `<war-button debounce-ms="400" debounce-mode="leading">Click fast</war-button>`,
  setup: (stage, log) => {
    let runs = 0;
    const button = stage.querySelector('war-button');
    if (button) button.onActivate = () => log(`runs: ${++runs}`);
  },
});
