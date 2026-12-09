import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F05',
  title: 'Disabled versus focusable disabled',
  description:
    'disabled leaves the tab order; focusable-when-disabled stays discoverable.',
  expectedBehavior: 'Tab skips the first and reaches the second.',
  markup: `<war-button disabled>Disabled</war-button> <war-button focusable-when-disabled description="Fill in the form first">Focusable disabled</war-button>`,
  setup(stage, log) {
    stage.addEventListener('war-click', (event) => log('activated'));
  },
});
