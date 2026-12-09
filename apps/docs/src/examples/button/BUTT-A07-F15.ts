import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F15',
  title: 'Floating action button',
  description:
    'war-fab is the floating form of the button, anchored to its container.',
  expectedBehavior: 'It stays in the bottom end corner.',
  markup: `<war-button>Page action</war-button>
<war-fab icon="+" label="New item" mode="anchored" position="bottom-end"></war-fab>`,
  setup(stage, log) {
    stage.addEventListener('war-click', (event) => log(event.type));
  },
});
