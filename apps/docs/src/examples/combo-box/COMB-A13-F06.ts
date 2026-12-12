import { demoSignals, frameworkExample } from '../../lib/combo-framework.js';
import { check } from '../../lib/element-example.js';

export default frameworkExample(
  'COMB-A13-F06',
  'SolidJS Adapter with Fine-Grained Signals',
  'The state is mapped to signals, so a keystroke writes only the signals whose value changed. The counter shows the writes.',
  {
    solid: `import { createWarComboBoxSignals } from '@warlockcode/warui';
const s = createWarComboBoxSignals(el, createSignal);
createEffect(() => console.log(s.activeOption()));`,
  },
  {
    options: Array.from({ length: 2000 }, (_, i) => `Option ${i}`),
    controls: [check('counter', 'Show write counter', true)],
    panel: (doc, box) => {
      const out = doc.createElement('output');
      out.setAttribute('data-panel', '');
      const counts: Record<string, number> = {};
      demoSignals(box, (name) => {
        counts[name] = (counts[name] ?? 0) + 1;
        out.textContent = JSON.stringify(counts);
      });
      return out;
    },
  },
);
