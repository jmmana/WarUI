import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F18',
  title: 'Deferred heavy handlers',
  description: 'defer-action lets the press paint before onActivate runs.',
  expectedBehavior: 'The log updates after the pressed state paints.',
  markup: `<war-button defer-action>Compute</war-button>`,
  setup: (stage, log) => {
    const button = stage.querySelector('war-button');
    if (button) button.onActivate = () => log('computed');
  },
});
