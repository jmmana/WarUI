import { warTextBoxBundle } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A12-F11', 'Tree-shakeable optional feature modules', 'Composes a bundle from optional modules and shows its size and import.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const b = warTextBoxBundle(['mask', 'counter']);
    const status = textBoxStatus(host);
    status.textContent = `${b.modules.join(' + ')}: ${b.bytes} bytes gzip. ${b.snippet}`;
  },
});
