import { warTextBoxStateMatrix, warTextBoxStateAxes, warTextBoxPixelDiff } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F10', 'Visual regression baseline state matrix', 'Every matrix cell has a stable id and a diff threshold.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const cells = warTextBoxStateMatrix(warTextBoxStateAxes);
    const diff = warTextBoxPixelDiff(new Uint8Array(40), new Uint8Array(40), 0.01);
    textBoxStatus(host).textContent = `${cells.length} baseline cells; self diff ${diff.percent}%`;
    textBoxTable(host, 'Matrix sample', ['Cell id'], cells.slice(0, 6).map((c) => [c.id]));
  },
});
