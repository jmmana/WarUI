import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F05',
  title: 'Standalone toggle button',
  description: 'pressed exposes aria-pressed and flips on activation.',
  expectedBehavior: 'Each activation flips the state and logs it.',
  markup: `<war-button pressed="false">Bold</war-button>`,
  setup(stage, log) {
    stage.addEventListener('war-button-pressed-change', (event) =>
      log(
        `pressed ${String((event as CustomEvent<{ pressed: boolean }>).detail.pressed)}`,
      ),
    );
  },
});
