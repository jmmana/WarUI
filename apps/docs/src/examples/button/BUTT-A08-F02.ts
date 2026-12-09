import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F02',
  title: 'Keyboard activation parity',
  description:
    'Enter activates on keydown and Space on keyup, like a native button.',
  expectedBehavior: 'Pointer and keyboard log the same activation.',
  markup: `<war-button>Activate</war-button>`,
  setup(stage, log) {
    stage.addEventListener('war-click', (event) => log('activated'));
  },
});
