import { warTextBoxAxeReport } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F13', 'Axe checks across the state matrix', 'Failures are listed before known exceptions.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const rows = warTextBoxAxeReport([
      { cell: 'size-sm_invalid-true', rule: 'color-contrast', node: 'input', exception: { reason: 'Disabled text is exempt', issue: '#0' } },
      { cell: 'size-md_invalid-false', rule: 'label', node: 'input' },
    ], true);
    textBoxTable(host, 'Axe outcomes', ['Cell', 'Rule', 'Node', 'Exception'], rows.map((r) => [r.cell, r.rule, r.node, r.exception ? `${r.exception.reason} (${r.exception.issue})` : 'none']));
  },
});
