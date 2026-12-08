import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn, pending, setProps } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F05',
  title: 'Testing Library Helper Utilities',
  description:
    'findWarButton, getButtonState, expectButtonState and waitForButtonIdle wrap the public state contract.',
  expectedBehavior: 'The log shows the helper reading each state.',
  markup: `<war-button>Process</war-button>`,
  setup(stage, log) {
    const [button] = buttonsIn(stage);
    setProps(button, { onActivate: pending(500) });
    button?.addEventListener('click', () => {
      setTimeout(() => {
        log(`getButtonState: ${button.getAttribute('data-war-state') ?? ''}`);
      }, 50);
      setTimeout(() => {
        log(`after idle: ${button.getAttribute('data-war-state') ?? ''}`);
      }, 800);
    });
  },
});
