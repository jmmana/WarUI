import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F09',
  title: 'Keyboard and Focus-Visible Test Suite',
  description:
    'Tab reaches every button, Enter and Space activate, and soft-disabled buttons are focusable but inert.',
  expectedBehavior: 'The soft-disabled button takes focus without activating.',
  markup: `<war-button>First</war-button><war-button soft-disabled>Focusable but inert</war-button><war-button>Last</war-button>`,
  setup(stage, log) {
    for (const button of buttonsIn(stage))
      button.addEventListener('war-activate', () => {
        log(`activated: ${button.textContent ?? ''}`);
      });
  },
});
