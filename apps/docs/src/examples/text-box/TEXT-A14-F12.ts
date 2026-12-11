import { warTextBoxSabotage, warTextBoxAxeRuleSets } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F12', 'Automated axe checks in component tests', 'Each sabotage maps to its axe rule and the WarUI fix.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const rows = (['label', 'describedby', 'contrast'] as const).map((k) => { const s = warTextBoxSabotage(k); return [k, s.rule, s.node, s.advice]; });
    textBoxTable(host, `Sabotage outcomes (rule sets: ${warTextBoxAxeRuleSets.join(', ')})`, ['Sabotage', 'Rule', 'Node', 'Fix'], rows);
  },
});
