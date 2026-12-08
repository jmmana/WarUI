import { delegateWarButtons } from '@warlockcode/warui';
import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F10',
  title: 'Event delegation',
  description: 'One listener handles every button under a container.',
  expectedBehavior: 'The log names the pressed action.',
  markup: `<war-button data-value="1" data-war-action="open">Open</war-button><war-button data-value="2" data-war-action="remove">Remove</war-button>`,
  setup: (stage, log) => {
    delegateWarButtons(stage, (_event, value, id) => log(`${id}:${value}`));
  },
});
