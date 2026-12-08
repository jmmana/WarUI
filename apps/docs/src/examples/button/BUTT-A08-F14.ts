import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F14',
  title: 'Toggle groups',
  description: 'Single and multiple selection expose aria-pressed.',
  expectedBehavior: 'Selecting updates the pressed state.',
  markup: `<war-button-group label="View" mode="single" default-value="List"><war-button>List</war-button><war-button>Grid</war-button></war-button-group>\n<war-button-group label="Style" mode="multiple"><war-button>Bold</war-button><war-button>Italic</war-button></war-button-group>`,
  setup(stage, log) {
    stage.addEventListener('war-change', (event) =>
      log(
        `war-change ${String((event as CustomEvent<Record<string, unknown>>).detail['value'])}`,
      ),
    );
  },
});
