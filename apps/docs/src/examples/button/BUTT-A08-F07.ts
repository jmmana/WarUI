import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F07',
  title: 'Minimum target size',
  description: 'hit-area enlarges the target without changing the visual size.',
  expectedBehavior: 'The small button accepts touches over 44px.',
  markup: `<war-button size="xs" hit-area="aaa">Tiny</war-button>`,
  setup(stage, log) {
    stage.addEventListener('war-click', (event) => log('activated'));
  },
});
