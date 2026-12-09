import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F11',
  title: 'Double-Submit Prevention Tests',
  description:
    'An async handler locks the button until its promise settles, so rapid clicks make one request.',
  expectedBehavior: 'Five fast clicks log a single request.',
  markup: `<war-button>Pay</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    let requests = 0;
    setProps(button, {
      onActivate: () => {
        requests++;
        log(`requests: ${requests}`);
        return pending(1000)();
      },
    });
  },
});
