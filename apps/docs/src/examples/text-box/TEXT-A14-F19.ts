import { warTextBoxMigrate } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F19', 'Migration notes from other libraries and native input', 'Mapping table with behavioural differences.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const m = warTextBoxMigrate({ onChange: 'handler', error: true, maxlength: 10 });
    textBoxStatus(host).textContent = `config ${JSON.stringify(m.config)}`;
    textBoxTable(host, 'Behavioural differences', ['Difference'], m.differences.map((d) => [d]));
  },
});
