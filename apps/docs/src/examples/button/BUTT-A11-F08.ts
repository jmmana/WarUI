import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F08',
  title: 'Per-Item Handler Without Closures (Payload Pattern)',
  description:
    'value reaches the single shared onActivate handler as event.value.',
  expectedBehavior: 'One handler serves every row and logs its own value.',
  markup: `<war-button value="row-1">Row 1</war-button><war-button value="row-2">Row 2</war-button><war-button value="row-3">Row 3</war-button>`,
  setup(stage, log) {
    const handler = (event: { value: string }) => {
      log(`handler received ${event.value}`);
    };
    for (const button of buttonsIn(stage))
      setProps(button, { onActivate: handler });
  },
});
