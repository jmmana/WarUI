import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';
import { recentSelections } from '@warlockcode/warui';

export default warComboBoxExample(
  'COMB-A12-F20',
  'Local Event and State Inspector (Opt-in Devtools)',
  'With devtools on, the inspector shows state, events, reducer diffs, middleware traces and plugins. Everything stays in the page; the trace can be exported or rewound.',
  [['debug-label', 'fruit']],
  {
    options: ['Apple', 'Banana', 'Cherry', 'Date'],
    controls: [check('devtools', 'Enable devtools', true)],
    setup: (box, values) => {
      box.devtools = values.devtools !== false;
      box.plugins = [recentSelections()];
      box.stateReducer = () => ({});
      box.middleware = [(_ctx, next) => next()];
    },
    actions: [
      ['Pause', (box) => box.recordDebug(false)],
      ['Record', (box) => box.recordDebug(true)],
      ['Export trace', (box) => JSON.parse(box.exportTrace()) as unknown],
      ['Rewind to snapshot 0', (box) => ({ restored: box.restoreSnapshot(0) })],
    ],
    panel: (doc, box) =>
      livePanel(doc, box, ['war-debug'], (b) => {
        const info = b.inspect();
        return {
          events: info.events.length,
          reducer: info.reducer.length,
          middleware: info.middleware.length,
          snapshots: info.snapshots,
          plugins: info.plugins.length,
        };
      }),
  },
);
