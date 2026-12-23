import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a02f18-name', 'Name', 'name', 'required')}
<details><summary>More</summary>${field('a02f18-city', 'City', 'city', 'required')}</details>
<div data-rating><button type="button" id="a02f18-rating">Give 5 stars</button></div>
${field('a02f18-email', 'Email', 'email', 'type="email" required')}
<div><span id="a02f18-notes-label">Notes</span> <div id="a02f18-notes" data-notes contenteditable="true" role="textbox" aria-labelledby="a02f18-notes-label"></div></div>
${field('a02f18-phone', 'Phone', 'phone', 'type="tel"')}
<div><button type="submit">Submit</button></div>`;

const TARGETS = ['name', 'city', 'rating', 'email', 'notes', 'phone'];

const example: Example = {
  featureId: 'FORM-A02-F18',
  title: 'Focus management',
  description:
    'setFocus(path, { select }) reaches native, custom and adapter fields, opening closed details. A failed submit focuses one invalid field, by page order or focusOrder "registration"; focusOnError false leaves focus alone.',
  expectedBehavior:
    'Submit takes you to the first problem; the button focuses the chosen field.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'order',
      label: 'focusOrder',
      type: 'select',
      default: 'dom',
      options: ['dom', 'registration'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'onError', label: 'focusOnError', type: 'checkbox', default: true },
    {
      name: 'target',
      label: 'Path for setFocus',
      type: 'select',
      default: 'email',
      options: TARGETS.map((value) => ({ value, label: value })),
    },
    {
      name: 'select',
      label: 'Select the text',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "form.focusOrder = 'registration';\nform.setFocus('email', { select: true });",
  ),
  async render(target, values) {
    const { createFieldBinding } =
      await import('@warlockcode/warui/components/form/field-controller');
    const { createFieldAdapter } =
      await import('@warlockcode/warui/components/form/field-adapter');
    await renderFormDemo(target, {
      fields,
      properties: {
        focusOrder: values['order'] === 'registration' ? 'registration' : 'dom',
        focusOnError: values['onError'] !== false,
        validators: {
          rating: (value) => (value ? undefined : 'Give a rating'),
        },
      },
      actions: {
        'Set focus': (form) =>
          form.setFocus(String(values['target'] ?? 'email'), {
            select: values['select'] === true,
          }),
      },
      panel: (form) => ({
        errors: form.getErrors(),
        focused: form.ownerDocument.activeElement?.id,
      }),
      setup: (form) => {
        const notes = form.querySelector<HTMLElement>('[data-notes]')!;
        // contenteditable takes focus itself; tabindex says so to older pages.
        notes.tabIndex = 0;
        createFieldAdapter({
          form,
          path: 'notes',
          container: notes,
          adapter: {
            mount: () => {},
            read: () => notes.textContent,
            write: (value) => (notes.textContent = String(value ?? '')),
            subscribe: (listener) => {
              notes.addEventListener('input', listener);
              return () => notes.removeEventListener('input', listener);
            },
            destroy: () => {},
            focus: () => notes.focus(),
          },
        });
        const button = form.querySelector<HTMLButtonElement>('#a02f18-rating')!;
        const rating = createFieldBinding(form, 'rating', () => {});
        rating.get().field.ref(button);
        button.addEventListener('click', () => rating.get().field.onChange(5));
      },
    });
  },
};

export default example;
