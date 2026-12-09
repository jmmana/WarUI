import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F17',
  title: 'Pooled and Capped Ripple Rendering',
  description:
    'rippleMaxConcurrent caps simultaneous ripples; finished elements return to a pool.',
  expectedBehavior: 'Ten rapid clicks never show more than the cap.',
  markup: `<war-button ripple ripple-max-concurrent="2">Click fast</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    button?.addEventListener('pointerdown', () => {
      setTimeout(() => {
        log(
          `ripples alive: ${button.shadowRoot?.querySelectorAll('[part=ripple]').length ?? 0} (cap 2)`,
        );
      }, 0);
    });
  },
});
