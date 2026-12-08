import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F06',
  title: 'Single-select toggle group',
  description: 'mode="single" keeps one button pressed.',
  expectedBehavior: 'Choosing a button releases the previous one.',
  markup: `<war-button-group label="View" mode="single" default-value="Day" required><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
  setup(stage, log) {
    stage.addEventListener('war-change', (event) =>
      log(
        `war-change ${String((event as CustomEvent<Record<string, unknown>>).detail['value'])}`,
      ),
    );
  },
});
