import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F15',
  title: 'RTL Snapshot and Behaviour Tests',
  description:
    'A right-to-left locale resolves dir=rtl so layout and arrows follow the reading direction.',
  expectedBehavior: 'The Arabic button reports data-dir rtl.',
  markup: `<war-button>Save</war-button><war-button locale="ar" auto-dir-from-locale>حفظ</war-button>`,
  setup(stage, log) {
    const [, rtl] = buttonsIn(stage);
    setTimeout(() => {
      log(
        `data-dir = ${rtl?.shadowRoot?.querySelector('[part=base]')?.getAttribute('data-dir') ?? ''}`,
      );
    }, 50);
  },
});
