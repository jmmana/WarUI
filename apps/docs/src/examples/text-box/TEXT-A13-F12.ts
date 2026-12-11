import { warTextBoxFieldEvent, warTextBoxFormState } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample('TEXT-A13-F12', 'React Hook Form integration', 'register-style props map the field event to name and value.', {
  setup: (field) => {
    const host = field.parentElement ?? field;
    void textBoxStatus;
    void textBoxTable;
    const state = warTextBoxFormState({ email: '' });
    const status = textBoxStatus(host);
    field.addEventListener('war-value-change', (e) => {
      const ev = warTextBoxFieldEvent('email', (e as CustomEvent<{ value: string }>).detail, 'change');
      state.change(ev.target.name, ev.target.value);
      status.textContent = `dirty: ${state.dirty().join(',') || 'none'}`;
    });
    field.addEventListener('blur', () => state.blur('email'), true);
  },
});
