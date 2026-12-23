import { multiSelectErrorSummary } from '@warlockcode/warui';
import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F16',
  title: 'Focus First Invalid and Error Summary',
  expected:
    'On submit the summary appears and takes focus; a link focuses its field. Without the summary, focus goes to the first invalid field.',
  markup: [['required', true], ['error-summary-id', 'summary']],
  setup({ doc, form, field, checkbox, select, button }) {
    const summary = doc.createElement('div');
    summary.id = 'mult-a15-f16-summary';
    summary.setAttribute('role', 'alert');
    summary.tabIndex = -1;
    summary.hidden = true;
    const fields = ['Departure', 'Stopovers', 'Arrival'].map((label) => {
      const element = field(label);
      element.name = label.toLowerCase();
      element.required = true;
      element.errorSummaryId = summary.id;
      element.scrollIntoViewOnInvalid = 'smooth';
      return element;
    });
    let wanted = true;
    checkbox('show summary', true, (on) => {
      wanted = on;
      summary.hidden = true;
      for (const element of fields) element.errorSummaryId = on ? summary.id : undefined;
    });
    select('scroll behaviour', ['smooth', 'auto', 'none'], (v) => {
      for (const element of fields) element.scrollIntoViewOnInvalid = v as ScrollBehavior | 'none';
    });
    // Capture runs before the field moves focus, so the summary is there to take it.
    form.addEventListener(
      'invalid',
      () => {
        if (!wanted) return;
        const list = doc.createElement('ul');
        for (const entry of multiSelectErrorSummary(fields)) {
          const link = doc.createElement('a');
          link.href = `#${entry.field}`;
          link.textContent = `${entry.field}: ${entry.message}`;
          link.addEventListener('click', (event) => {
            event.preventDefault();
            const match = fields.find((element) => element.name === entry.field);
            match?.focus();
            match?.scrollIntoView({ block: 'center' });
          });
          const item = doc.createElement('li');
          item.append(link);
          list.append(item);
        }
        summary.replaceChildren('Please fix these fields:', list);
        summary.hidden = false;
      },
      true,
    );
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => event.preventDefault());
    form.append(summary, ...fields, submit);
  },
});
