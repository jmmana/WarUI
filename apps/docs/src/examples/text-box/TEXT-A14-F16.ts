import { warTextBoxPlaygroundSource, warTextBoxPlaygroundEncode, warTextBoxPlaygroundDecode } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A14-F16', 'Live example playground with config controls and synced source', 'Source omits defaults; the share link restores state.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const props = { label: 'Name', clearable: true, size: 'md' };
    const status = textBoxStatus(host);
    const link = warTextBoxPlaygroundEncode(props);
    status.textContent = `${warTextBoxPlaygroundSource(props, { size: 'md', clearable: false })} | restored: ${JSON.stringify(warTextBoxPlaygroundDecode(link))}`;
  },
});
