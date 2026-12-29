import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F21',
  'Arrow keys in right-to-left',
  'Horizontal arrows follow the screen, or the reading order when asked.',
  {
    code: "{ rtlArrowMapping: 'visual' }",
    setup({ keys, s, select, watch }) {
      select('Direction', ['ltr', 'rtl', 'auto'], 'ltr', (value) => {
        s.style.direction = value === 'auto' ? '' : value;
        s.requestUpdate();
      });
      select('Mapping', ['visual', 'logical'], 'visual', (value) =>
        keys.setOptions({ rtlArrowMapping: value as never }),
      );
      watch('focus-change', 'panel-move-preview');
    },
  },
);
