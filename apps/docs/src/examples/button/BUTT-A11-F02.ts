import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F02',
  title: 'Opt-In Ripple',
  description:
    'The default button renders no ripple element; setting the ripple attribute opts a single button in.',
  expectedBehavior:
    'Pressing the plain button adds no ripple part; pressing the ripple button adds one.',
  markup: `<war-button>Core</war-button><war-button ripple>Ripple</war-button>`,
  setup(stage, log) {
    const buttons = buttonsIn(stage);
    const count = () =>
      buttons.map(
        (b) => b.shadowRoot?.querySelectorAll('[part=ripple]').length ?? 0,
      );
    for (const button of buttons)
      button.addEventListener('click', () =>
        log(`ripple parts (core, ripple): ${count().join(', ')}`),
      );
  },
});
