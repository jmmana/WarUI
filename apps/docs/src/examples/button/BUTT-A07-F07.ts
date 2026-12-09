import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F07',
  title: 'Multi-select toggle group',
  description: 'mode="multiple" toggles buttons independently with a max.',
  expectedBehavior: 'A third selection is refused.',
  markup: `<war-button-group label="View" mode="multiple" max="2"><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
  setup(stage, log) {
    stage.addEventListener('war-change', (event) =>
      log(
        `war-change ${String((event as CustomEvent<Record<string, unknown>>).detail['value'])}`,
      ),
    );
  },
});
