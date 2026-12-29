import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F02',
  'Spatial arrow-key navigation',
  'Arrow keys move to the nearest panel on screen, not to the next one in the source.',
  {
    code: "{ navigationStrategy: 'spatial' }",
    setup({ keys, toggle, select, watch }) {
      select('Strategy', ['spatial', 'dom-order'], 'spatial', (value) =>
        keys.setOptions({ navigationStrategy: value as never }),
      );
      toggle('Wrap at edges', false, (value) =>
        keys.setOptions({ wrapNavigation: value }),
      );
      watch('focus-change', 'panel-navigate');
    },
  },
);
