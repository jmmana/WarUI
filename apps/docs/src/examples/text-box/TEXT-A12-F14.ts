import { warTextBoxBudgetReport, warTextBoxModuleBytes } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A12-F14', 'Enforced bundle-size budget', 'Each entry point shows size, budget and headroom.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const report = warTextBoxBudgetReport([
      { entry: 'core', budget: 6000, size: warTextBoxModuleBytes.core.gzip },
      { entry: 'mask', budget: 2000, size: warTextBoxModuleBytes.mask.gzip },
    ]);
    textBoxTable(host, 'Size budget (gzip bytes)', ['Entry', 'Size', 'Budget', 'Headroom', 'Status'], report.map((r) => [r.entry, String(r.size), String(r.budget), String(r.headroom), r.ok ? 'within budget' : 'over budget']));
  },
});
