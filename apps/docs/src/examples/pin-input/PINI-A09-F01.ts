import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F01',
  title: 'Rendering cost',
  expectedBehavior: 'Updates are batched and counted.',
  controls: [],
  attributes: () => [['render-budget', '16']],
  setup: (el, { say, button }) => {
    button('Update', () => {
      el.setValue('123');
      setTimeout(() => say(`renders: ${el.diagnostics().renders}`));
    });
  },
});
