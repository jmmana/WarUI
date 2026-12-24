import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f11-id', 'Record id', 'id', 'value="7" readonly')}
${field('a12f11-name', 'Name', 'name', 'value="Ana"')}
${field('a12f11-city', 'City', 'address.city', 'value="Lima"')}
<button type="submit">Save changes</button>`;

const example: Example = {
  featureId: 'FORM-A12-F11',
  title: 'Submit only dirty fields',
  description:
    'With `submitMode="dirty"` the handler gets only what differs from the starting values, plus the paths in `alwaysInclude`. A list is sent whole. `emptyDirtySubmit="skip"` sends nothing when nothing changed.',
  expectedBehavior:
    'Change one field and save: the payload has that field and the id. Put it back and it leaves the payload.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'dirty',
      label: 'submitMode dirty',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'skip',
      label: 'Skip empty sends',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "form.submitMode = 'dirty';\nform.alwaysInclude = ['id'];\nform.onSubmit = (changes) => patch(changes);",
  ),
  async render(target, values) {
    let payload: unknown = null;
    await renderFormDemo(target, {
      fields,
      properties: {
        submitMode: values['dirty'] === false ? 'all' : 'dirty',
        // The id alone is still something to send, so it is left out to skip.
        alwaysInclude: values['skip'] === true ? [] : ['id'],
        emptyDirtySubmit: values['skip'] === true ? 'skip' : 'send',
        onSubmit: (sent) => (payload = sent),
      },
      panel: (form) => ({ dirtyFields: form.dirtyFields, payload }),
    });
  },
};

export default example;
