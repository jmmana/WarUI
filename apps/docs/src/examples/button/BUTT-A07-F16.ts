import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F16',
  title: 'Extended FAB with scroll collapse',
  description:
    'extended shows the label; collapse-on-scroll hides it while scrolling.',
  expectedBehavior: 'The accessible name is the same in both states.',
  markup: `<war-button>Page action</war-button>
<war-fab icon="+" label="Compose" extended collapse-on-scroll mode="anchored" position="bottom-end"></war-fab>`,
});
