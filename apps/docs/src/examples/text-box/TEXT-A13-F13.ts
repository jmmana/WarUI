import { warTextBoxFieldEvent, warTextBoxFormState } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A13-F13', 'Formik integration', 'handleChange reads name and value straight from the event target.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const state = warTextBoxFormState({ email: '' });
    const status = textBoxStatus(host);
    const show = () => { status.textContent = `values=${JSON.stringify(state.values)} errors=${JSON.stringify(state.visibleErrors())}`; };
    field.addEventListener('war-value-change', (e) => {
      const ev = warTextBoxFieldEvent('email', (e as CustomEvent<{ value: string }>).detail);
      state.change(ev.target.name, ev.target.value);
      state.validate({ email: (v) => (v.includes('@') ? '' : 'Enter an email') });
      show();
    });
    field.addEventListener('blur', () => { state.blur('email'); show(); }, true);
  },
});
