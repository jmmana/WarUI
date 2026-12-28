import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f18-name', 'Project name', 'name', 'value="Atlas"')}
<p>Sidebar: <output data-sidebar>Atlas</output></p>
<button type="submit">Rename</button>`;

const example: Example = {
  featureId: 'FORM-A12-F18',
  title: 'Optimistic updates with rollback',
  description:
    '`onOptimistic(values, context)` puts the expected result on the page after the checks and before the handler, and returns how to take it back. A failure or an abort runs that once and says so; a success drops it. `isOptimistic` and `optimisticValues` tell what is not confirmed. With overlapping sends the newer ones are undone first and then made again.',
  expectedBehavior:
    'The sidebar changes at once. With the failing outcome it goes back after a moment and the error shows.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'fails',
      label: 'The save fails',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'optimistic',
      label: 'Optimistic',
      type: 'checkbox',
      default: true,
    },
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 2000 },
  ],
  sources: demoSources(
    fields,
    'form.onOptimistic = ({ name }) => {\n  const before = sidebar.value;\n  sidebar.value = name;\n  return () => (sidebar.value = before);\n};',
  ),
  async render(target, values) {
    let rollbacks = 0;
    const getSidebar = () =>
      target.querySelector<HTMLOutputElement>('[data-sidebar]')!;
    const setName = (name: unknown) => (getSidebar().value = String(name));
    await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: 'keep',
        onOptimistic:
          values['optimistic'] === false
            ? undefined
            : ({ name }) => {
                const before = getSidebar().value;
                setName(name);
                return () => setName(before);
              },
        onRollback: () => void (rollbacks += 1),
        onSubmit: async ({ name }) => {
          await sleep(Number(values['latency'] ?? 2000));
          if (values['fails'] === true) throw new Error('Not saved');
          setName(name);
        },
      },
      panel: (form) => ({
        isOptimistic: form.isOptimistic ?? false,
        submitStatus: form.formState.submitStatus,
        rollbacks,
      }),
    });
  },
};

export default example;
