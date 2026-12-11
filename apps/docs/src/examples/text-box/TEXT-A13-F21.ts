import { warTextBoxScenarioDiff } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A13-F21', 'Cross-adapter conformance playground', 'A scenario is run for several adapters and the first difference is named.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const diff = warTextBoxScenarioDiff([
      { adapter: 'web component', events: ['input', 'change'], value: 'Ada' },
      { adapter: 'react', events: ['input', 'change'], value: 'Ada' },
      { adapter: 'vue', events: ['input'], value: 'Ada' },
    ]);
    textBoxTable(host, 'Parity', ['Adapter', 'Difference'], diff.length ? diff.map((d) => [d.adapter, d.difference]) : [['all', 'parity']]);
  },
});
