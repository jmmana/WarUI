import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F12',
  title: 'Descriptions and shortcut exposure',
  description:
    'description and shortcut add context without lengthening the name.',
  expectedBehavior: 'The shortcut is exposed through aria-keyshortcuts.',
  markup: `<war-button shortcut="Control+S" description="Saves the draft">Save</war-button>`,
  setup(stage, log) {
    stage.addEventListener('war-click', (event) => log('activated'));
  },
});
