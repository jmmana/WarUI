import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<div data-tasks></div>
<p id="a01f22-changes">Changes since the start</p><ul aria-labelledby="a01f22-changes"></ul>`;

const TASKS = ['Plan', 'Design', 'Build', 'Test', 'Ship'].map(
  (title, index) => ({
    id: index + 1,
    title,
  }),
);

function drawTasks(form: WarForm): void {
  const host = form.querySelector('[data-tasks]')!;
  const { items } = form.fieldArray('tasks');
  while (host.children.length > items.length) host.lastElementChild!.remove();
  while (host.children.length < items.length)
    host.append(document.createElement('input'));
  items.forEach(({ path, index }) => {
    const input = host.children[index]!;
    input.setAttribute('name', `${path}.title`);
    input.setAttribute('aria-label', `Task ${index + 1}`);
  });
}

function drawChanges(form: WarForm): void {
  const { added, removed, moved, modified } = form.getArrayChanges('tasks');
  const lines = [
    ...added.map((item) => `Added at position ${item.index + 1}`),
    ...removed.map((item) => `Removed from position ${item.index + 1}`),
    ...moved.map(
      (item) => `Moved from position ${item.from + 1} to ${item.to + 1}`,
    ),
    ...modified.map((item) => `Modified at position ${item.index + 1}`),
  ];
  form.querySelector('ul')!.replaceChildren(
    ...(lines.length ? lines : ['No changes']).map((text) => {
      const line = document.createElement('li');
      line.textContent = text;
      return line;
    }),
  );
}

const example: Example = {
  featureId: 'FORM-A01-F22',
  title: 'Identity-aware array dirty state',
  description:
    'fieldArray(path, { idKey }) matches items by id; arrayDirtyMode chooses identity or index; getArrayChanges(path) lists added, removed, moved and modified items.',
  expectedBehavior:
    'In identity mode a moved task is listed as moved and its title stays clean; in index mode every shifted task is modified.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'arrayDirtyMode',
      type: 'select',
      default: 'identity',
      options: ['identity', 'index'].map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    "form.arrayDirtyMode = 'identity';\nconst tasks = form.fieldArray('tasks', { idKey: 'id' });\nawait tasks.move(4, 0);\nform.getArrayChanges('tasks'); // { added, removed, moved, modified }",
  ),
  async render(target, values) {
    const list = (form: WarForm) => form.fieldArray('tasks', { idKey: 'id' });
    let next = TASKS.length + 1;
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { tasks: TASKS },
        arrayDirtyMode: values['mode'] === 'index' ? 'index' : 'identity',
      },
      actions: {
        'Move last task first': (form) =>
          list(form).move(list(form).items.length - 1, 0),
        'Edit second task': (form) => form.setValue('tasks[1].title', 'Edited'),
        'Add a task': (form) => list(form).append({ id: next++, title: 'New' }),
        'Remove first task': (form) => list(form).remove(0),
      },
      panel: (form) => ({
        isDirty: form.isDirty,
        dirtyFields: form.dirtyFields,
      }),
      setup: (form) => {
        const draw = () => {
          drawTasks(form);
          drawChanges(form);
        };
        list(form);
        form.subscribe(draw);
        void form.getState().then(draw);
      },
    });
  },
};

export default example;
