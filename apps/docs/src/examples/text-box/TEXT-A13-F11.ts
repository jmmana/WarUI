import { warTextBoxTypeSnippet } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A13-F11', 'TypeScript definitions for every adapter', 'Correct and deliberately wrong snippets per adapter.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const rows = (['react', 'angular', 'vue', 'svelte', 'blazor'] as const).flatMap((a) => [false, true].map((wrong) => {
      const s = warTextBoxTypeSnippet(a, wrong);
      return [a, wrong ? 'wrong' : 'correct', s.code, s.diagnostic ?? 'compiles'];
    }));
    textBoxTable(host, 'Adapter type checks', ['Adapter', 'Snippet', 'Code', 'Diagnostic'], rows);
  },
});
