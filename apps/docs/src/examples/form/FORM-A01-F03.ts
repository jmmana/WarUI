import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const NAMES = { displayName: 'Display name', email: 'Email', city: 'City', phone: 'Phone' };

const fields = `${Object.entries(NAMES)
  .map(
    ([name, label]) =>
      `<div><label for="a01f03-${name}">${label}</label><input id="a01f03-${name}" name="${name}" /><small id="a01f03-${name}-badge" data-badge="${name}" hidden>modified</small></div>`,
  )
  .join('\n')}
<p id="a01f03-hint">Save is available once something changes.</p>
<button type="submit" aria-describedby="a01f03-hint">Save</button>`;

const example: Example = {
  featureId: 'FORM-A01-F03',
  title: 'Dirty tracking per field and form',
  description:
    'A field is dirty while it differs from its initial value (empty, null and undefined count as equal; spaces count as a change).',
  expectedBehavior:
    'Typing shows the modified badge and enables Save; typing the original value back removes it.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "form.subscribe((state) => {\n  save.setAttribute('aria-disabled', String(state.isPristine));\n}, { topics: ['dirty'] });\nform.isFieldDirty('email');\nform.dirtyFields; // { email: true }",
  ),
  async render(target) {
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { displayName: 'Ada', email: 'ada@example.com', city: 'London' },
        // A pristine form is not sent.
        submitHandler: (values) => values,
      },
      panel: (form) => ({ isDirty: form.isDirty, dirtyFields: form.dirtyFields }),
      setup: (form) => {
        const save = form.querySelector('[type="submit"]')!;
        const draw = () => {
          save.setAttribute('aria-disabled', String(form.isPristine));
          for (const badge of form.querySelectorAll<HTMLElement>('[data-badge]')) {
            const name = badge.dataset['badge']!;
            badge.hidden = !form.isFieldDirty(name);
            const input = form.querySelector(`[name="${name}"]`)!;
            if (badge.hidden) input.removeAttribute('aria-describedby');
            else input.setAttribute('aria-describedby', badge.id);
          }
        };
        save.addEventListener('click', (event) => form.isPristine && event.preventDefault());
        form.subscribe(draw);
        void form.getState().then(draw);
      },
    });
  },
};

export default example;
