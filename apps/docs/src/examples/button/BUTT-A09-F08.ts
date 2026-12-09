import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F08',
  title: 'Per-instance string overrides',
  description:
    'labels overrides single catalogue keys on one button, with placeholders.',
  expectedBehavior: 'The overridden key wins over any provider and locale.',
  markup: `<war-button locale="de">Order</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setProps(button, {
      labels: { loading: 'Submitting order…' },
      onActivate: pending(800),
    });
    button?.addEventListener('click', () => {
      setTimeout(() => {
        log(
          `Announced: ${stage.ownerDocument.querySelector('[data-war-button-live=polite]')?.textContent ?? ''}`,
        );
      }, 50);
    });
  },
});
