import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, onEvent, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F16',
  title: 'Sanitising untrusted bidi control characters',
  description:
    'sanitize-bidi strips or balances override and isolate characters and reports them.',
  expectedBehavior:
    'The label loses the override and the event reports what was removed.',
  markup: `<war-button sanitize-bidi="strip">Pay\u202Ealert</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    onEvent(
      button,
      'war-bidisanitize',
      log,
      (detail) => `Removed ${JSON.stringify(detail)}`,
    );
    setProps(button, { sanitizeBidi: 'strip' });
    button?.append(' ');
  },
});
