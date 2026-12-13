import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { livePanel } from '../../lib/combo-panels.js';
import { choice } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A12-F15',
  'State Reducer Override',
  'stateReducer(state, action) sees every transition before it is applied and returns the changes to use instead. The log shows what was proposed and what was kept.',
  [
    ['multiple', true],
    ['checkboxes', true],
  ],
  {
    options: ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'],
    controls: [
      choice('preset', 'Reducer preset', 'keep open after select', [
        'none',
        'keep open after select',
        'keep query after select',
        'prevent highlight wrap',
      ]),
    ],
    setup: (box, values) => {
      box.devtools = true;
      const preset = String(values.preset);
      box.stateReducer = (state, { type, changes }) => {
        if (preset === 'keep open after select' && type === 'select')
          return { open: true };
        if (preset === 'keep query after select' && type === 'select')
          return { inputValue: state.inputValue };
        if (
          preset === 'prevent highlight wrap' &&
          type === 'highlight' &&
          state.highlightedIndex === 4 &&
          changes.highlightedIndex === 0
        )
          return { highlightedIndex: 4 };
        return {};
      };
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-debug'], (b) => b.inspect().reducer.slice(-3)),
  },
);
