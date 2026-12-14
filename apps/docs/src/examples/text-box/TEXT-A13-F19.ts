import { warTextBoxPreserveEarlyInput } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A13-F19', 'SSR and hydration in meta-frameworks', 'Text typed before hydration is preserved by the adopt-dom policy.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const status = textBoxStatus(host);
    const box = { value: '' };
    status.textContent = `after hydration: ${warTextBoxPreserveEarlyInput(box, 'typed early')}`;
  },
});
