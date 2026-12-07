import { pinInputDemo } from '../../lib/pin-input-demo.js';
import { applyPinInputTheme, createPinInputTheme } from '@warlockcode/warui';

export default pinInputDemo({
  featureId: 'PINI-A06-F07',
  title: 'Brand theming kit',
  expectedBehavior: 'A brand colour becomes plain tokens.',
  controls: [],
  attributes: () => [['value', '123456']],
  setup: (el, { say, button }) => {
    button('Apply brand', () => {
      const theme = createPinInputTheme({
        color: 'var(--war-color-primary)',
        radius: '2px',
      });
      applyPinInputTheme(el, theme.tokens);
      say(theme.css);
    });
  },
});
