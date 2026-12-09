import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F04',
  title: 'Label in name',
  description:
    'An accessible name must contain the visible label; development mode warns.',
  expectedBehavior: 'The second button raises a label-not-in-name warning.',
  markup: `<war-button aria-label="Delete file">Delete</war-button> <war-button aria-label="Remove">Delete</war-button>`,
  setup(stage, log) {
    stage.addEventListener('war-button-dev-warning', (event) =>
      log((event as CustomEvent<{ code: string }>).detail.code),
    );
  },
});
