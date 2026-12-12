import { warTextBoxStateMatrix, warTextBoxEnvironmentAxes } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F11', 'Visual baselines for themes, RTL, density and forced colors', 'Environment axes multiply a base cell.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const cells = warTextBoxStateMatrix(warTextBoxEnvironmentAxes);
    textBoxStatus(host).textContent = `${cells.length} environment baselines`;
    textBoxTable(host, 'Environment sample', ['Cell id'], cells.slice(0, 6).map((c) => [c.id]));
  },
});
