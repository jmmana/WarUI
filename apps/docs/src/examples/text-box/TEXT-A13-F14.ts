import { warTextBoxFormState } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A13-F14', 'VeeValidate integration', 'Field props spread without manual mapping; meta tracks touched and dirty.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const state = warTextBoxFormState({ name: '' });
    const status = textBoxStatus(host);
    const meta = () => { status.textContent = `touched=${state.touched.has('name')} dirty=${state.dirty().length > 0} valid=${Object.keys(state.errors).length === 0}`; };
    field.addEventListener('war-value-change', (e) => { state.change('name', (e as CustomEvent<{ value: string }>).detail.value); state.validate({ name: (v) => (v ? '' : 'Required') }); meta(); });
    field.addEventListener('blur', () => { state.blur('name'); meta(); }, true);
  },
});
