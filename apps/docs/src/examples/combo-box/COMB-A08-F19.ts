import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';
import { choice } from '../../lib/element-example.js';

export default frameworkExample(
  'COMB-A08-F19',
  'React Form Libraries: react-hook-form and Formik',
  'value and onChange bind the field, onStateChange reports touched, and the forwarded ref focuses the field on an error. A required multi-select shows the schema error.',
  {
    'react-hook-form': `<Controller name="tags" control={control} rules={{ required: true }}
  render={({ field }) => <WarComboBox multiple ref={field.ref} value={field.value}
    onChange={(e) => field.onChange(e.detail.value)} onStateChange={field.onBlur} />} />`,
    formik: `<Field name="tags">{({ field, form }) => (
  <WarComboBox multiple values={field.value}
    onChange={(e) => form.setFieldValue('tags', e.detail.value)} />)}</Field>`,
  },
  {
    controls: [
      choice('mode', 'Validation mode', 'onSubmit', [
        'onSubmit',
        'onBlur',
        'onChange',
      ]),
    ],
    options: ['react', 'vue', 'angular'],
    setup: (box) => {
      box.multiple = true;
      box.required = true;
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change', 'war-state-change'], (b) => ({
        values: b.selectedValues,
        error: b.checkValidity() ? '' : b.validationMessage,
        touched: b.touched,
      })),
  },
);
