import { getMultiSelectSchemaAdapter } from '@warlockcode/warui';
import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F25',
  title: 'Schema-Agnostic Validation Adapter',
  expected:
    'Changing the rules updates validation live; every schema message appears under the "schema" key, also from an async parse.',
  markup: [['show-all-errors', true]],
  setup({ form, field, input, checkbox, button, show }) {
    const picker = field('Countries');
    picker.showAllErrors = true;
    const rules = { min: 1, max: 3, allowed: 'Japan,Brazil,Canada' };
    let later = false;
    // A hand-written schema with the `safeParse` shape of the usual libraries.
    const parse = (value: unknown) => {
      const list = value as string[];
      const allowed = rules.allowed.split(',');
      const issues = [
        ...(list.length < rules.min ? [{ message: `Pick at least ${rules.min}.` }] : []),
        ...(list.length > rules.max ? [{ message: `Pick at most ${rules.max}.` }] : []),
        ...list.filter((v) => !allowed.includes(v)).map((v) => ({ message: `${v} is not allowed.` })),
      ];
      return issues.length
        ? { success: false as const, error: { issues } }
        : { success: true as const };
    };
    const apply = () => {
      picker.schemaAdapter = getMultiSelectSchemaAdapter(
        later ? { safeParseAsync: async (value) => parse(value) } : { safeParse: parse },
      );
    };
    apply();
    picker.markAsTouched();
    input('min', '1', (v) => ((rules.min = Number(v)), apply()), 'number');
    input('max', '3', (v) => ((rules.max = Number(v)), apply()), 'number');
    input('enum', rules.allowed, (v) => ((rules.allowed = v), apply()));
    checkbox('async', false, (on) => ((later = on), apply()));
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show('submitted');
    });
    picker.addEventListener('invalid', () => show(picker.errors));
    form.append(picker, submit);
  },
});
