import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F12',
  title: 'Long-Press Interaction Tests',
  description:
    'long-press-ms fires onLongPress after the hold; releasing early fires a normal activation.',
  expectedBehavior: 'Holding for 500ms logs a long press.',
  markup: `<war-button long-press-ms="500">Hold me</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setProps(button, { onLongPress: () => log('long press fired') });
  },
});
