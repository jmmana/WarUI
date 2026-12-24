import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f20-title', 'Title', 'title', 'value="Visit"')}
${field('a12f20-notes', 'Notes', 'notes')}
<button type="submit">Save notes</button>`;

const MODES = ['readonly', 'trackChanges', 'none'] as const;

const example: Example = {
  featureId: 'FORM-A12-F20',
  title: 'Field locking while pending',
  description:
    '`lockWhilePending="readonly"` makes the fields read-only, still focusable, while the send runs. `trackChanges` leaves them open and `changedSinceSubmit` lists what was edited after the send; after success only those stay dirty.',
  expectedBehavior:
    'With `trackChanges`, save and type in Notes before the answer: after it, `notes` is listed and the form is dirty only there.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'lockWhilePending',
      type: 'select',
      options: MODES.map((value) => ({ label: value, value })),
      default: 'trackChanges',
    },
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 4000 },
  ],
  sources: demoSources(
    fields,
    "form.lockWhilePending = 'trackChanges';\nform.onSubmit = (values) => save(values);",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        lockWhilePending: (values['mode'] ??
          'trackChanges') as (typeof MODES)[number],
        onSubmit: () => sleep(Number(values['latency'] ?? 4000)),
      },
      panel: (form) => ({
        changedSinceSubmit: form.changedSinceSubmit ?? [],
        dirtyFields: form.dirtyFields,
      }),
    });
  },
};

export default example;
