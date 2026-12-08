import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F18',
  title: 'Overflow into a more menu',
  description:
    'overflow="menu" moves buttons that do not fit; data-priority keeps one longer.',
  expectedBehavior: 'Narrow the page and the extra buttons move to the menu.',
  markup: `<war-button-group label="Document" overflow="menu"><war-button data-priority="2">Save</war-button><war-button>Duplicate</war-button><war-button>Export</war-button><war-button>Print</war-button></war-button-group>`,
  setup(stage, log) {
    stage.addEventListener('war-overflow-change', (event) => log(event.type));
  },
});
