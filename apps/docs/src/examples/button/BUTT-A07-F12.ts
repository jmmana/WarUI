import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F12',
  title: 'Split button',
  description:
    'A primary war-button plus a dropdown segment filled through the menu slot.',
  expectedBehavior:
    'The primary acts at once; the arrow opens the alternatives.',
  markup: `<war-button-group label="Save options"><war-button>Save</war-button><war-button slot="menu" variant="ghost">Save as draft</war-button></war-button-group>`,
  setup(stage, log) {
    stage.addEventListener('war-click', (event) =>
      log((event.target as HTMLElement).textContent ?? ''),
    );
  },
});
