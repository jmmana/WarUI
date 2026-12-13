import { warTextBoxBindValue } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A13-F08', 'Svelte wrapper: bind:value and runes', 'A bound value updates from the field without feedback loops.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const status = textBoxStatus(host);
    const binding = warTextBoxBindValue(field as HTMLElement & { value?: string }, (value) => { status.textContent = `state=${value} count=${value.length}`; });
    binding.update('Ada');
  },
});
