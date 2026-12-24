import type { WarFormComparator } from '@warlockcode/warui/components/form/exports';
import type { Example, Control } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a01f20-date', 'Date', 'date')}
${field('a01f20-notes', 'Notes', 'notes')}
${field('a01f20-amount', 'Amount', 'amount')}`;

const createControl = (name: string, label: string): Control => ({
  name,
  label: `Comparator of ${label}`,
  type: 'select',
  default: 'default',
  options: ['default', 'dateDay', 'trimmed', 'numeric'].map((value) => ({
    value,
    label: value,
  })),
});

const example: Example = {
  featureId: 'FORM-A01-F20',
  title: 'Custom equality for dirty state',
  description:
    'fields[path].isEqual, or form.isEqual for every field, decides when a value counts as unchanged: dateDay, trimmed, numeric or your own. One that throws falls back to strict equality.',
  expectedBehavior:
    'With trimmed, a trailing space does not make notes dirty. With numeric, 10.0 equals 10. With dateDay, another time of the same day is unchanged.',
  element: 'war-form',
  status: 'stable',
  controls: [
    createControl('date', 'date'),
    createControl('notes', 'notes'),
    createControl('amount', 'amount'),
  ],
  sources: demoSources(
    fields,
    "form.fields = { notes: { isEqual: 'trimmed' }, amount: { isEqual: 'numeric' } };\nform.isEqual = (now, start) => Object.is(now, start); // every other field",
  ),
  async render(target, values) {
    const rules = ['date', 'notes', 'amount'].flatMap((name) => {
      const chosen = String(values[name] ?? 'default');
      return chosen === 'default'
        ? []
        : [[name, { isEqual: chosen as WarFormComparator }]];
    });
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: {
          date: '2026-01-02T08:00',
          notes: 'Call back',
          amount: '10',
        },
        fields: Object.fromEntries(rules),
      },
      panel: (form) => ({
        dirtyFields: form.dirtyFields,
        patch: form.getDirtyValues(),
      }),
    });
  },
};

export default example;
