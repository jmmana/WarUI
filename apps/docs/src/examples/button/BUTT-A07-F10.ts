import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F10',
  title: 'Segmented control',
  description: 'pattern="segmented" with a sliding indicator.',
  expectedBehavior: 'Selecting a segment moves the indicator.',
  markup: `<war-button-group label="View" pattern="segmented" mode="single" indicator="slider" default-value="Day" required><war-button>Day</war-button><war-button>Week</war-button><war-button>Month</war-button></war-button-group>`,
  setup(stage, log) {
    stage.addEventListener('war-change', (event) =>
      log(
        `war-change ${String((event as CustomEvent<Record<string, unknown>>).detail['value'])}`,
      ),
    );
  },
});
