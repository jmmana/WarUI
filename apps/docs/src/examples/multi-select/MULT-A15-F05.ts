import { formExample } from '../../lib/multi-select-form-example.js';

const german = {
  required: 'Bitte wählen Sie mindestens eine Option.',
  max: 'Wählen Sie höchstens {n} Optionen.',
};

export default formExample({
  id: 'MULT-A15-F05',
  title: 'Error Message Display and Customization',
  expected:
    'The message follows the locale or the custom text; a template adds an icon; "none" hides it but keeps aria-invalid.',
  markup: [['required', true], ['max-selected', '3'], ['error-placement', 'below']],
  async setup({ doc, form, field, select, input, checkbox }) {
    const { html } = await import('lit');
    const offices = field('Offices');
    offices.required = true;
    offices.maxSelected = 3;
    offices.value = ['Austria', 'Brazil', 'Canada', 'Japan'];
    offices.markAsTouched();
    let locale = 'en';
    let custom = '';
    const apply = () => {
      offices.locale = locale;
      offices.errorMessages = {
        ...(locale === 'de' ? german : {}),
        ...(custom ? { max: custom, required: custom } : {}),
      };
    };
    select('locale', ['en', 'de'], (v) => ((locale = v), apply()));
    input('custom message', '', (v) => ((custom = v), apply()));
    select('errorPlacement', ['below', 'tooltip', 'none'], (v) => {
      offices.errorPlacement = v as 'below' | 'tooltip' | 'none';
    });
    checkbox('use template', false, (on) => {
      offices.errorTemplate = on
        ? (_issues, detail) => html`<span aria-hidden="true">⚠</span> ${detail?.message}`
        : undefined;
    });
    checkbox('showAllErrors', false, (on) => (offices.showAllErrors = on));
    const remove = doc.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Clear all';
    remove.addEventListener('click', () => (offices.value = []));
    form.append(offices, remove);
  },
});
