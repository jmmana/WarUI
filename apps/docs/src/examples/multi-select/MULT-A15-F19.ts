import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F19',
  title: 'Form Association Outside the Form Element',
  expected:
    'With form="search" the sidebar values submit and reset with that form; clearing the attribute detaches the field.',
  markup: [['name', 'filters'], ['form', 'search']],
  setup({ doc, form, field, input, button, show, entries }) {
    form.id = 'search';
    const filters = field('Filters');
    filters.name = 'filters';
    filters.setAttribute('form', 'search');
    filters.defaultValue = ['Japan'];
    filters.value = ['Japan'];
    input('form attribute', 'search', (v) => {
      if (v) filters.setAttribute('form', v);
      else filters.removeAttribute('form');
      show({ form: filters.form?.id ?? null });
    });
    const query = doc.createElement('input');
    query.name = 'q';
    query.value = 'hotel';
    query.setAttribute('aria-label', 'Search text');
    const submit = button('Submit', () => {}, 'submit');
    const reset = button('Reset', () => {}, 'reset');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show({ form: filters.form?.id ?? null, entries: entries() });
    });
    const sidebar = doc.createElement('aside');
    sidebar.append(filters);
    form.append(query, submit, reset);
    form.after(sidebar);
  },
});
