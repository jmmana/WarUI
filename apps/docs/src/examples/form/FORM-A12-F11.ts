import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f11-id', 'Record id', 'id', 'value="7" readonly')}
${field('a12f11-name', 'Name', 'name', 'value="Ana"')}
${field('a12f11-city', 'City', 'address.city', 'value="Lima"')}
${field('a12f11-zip', 'Postcode', 'address.zip', 'value="15001"')}
<fieldset>
  <legend>Tags</legend>
  <label><input type="checkbox" name="tags" value="vip" checked /> VIP</label>
  <label><input type="checkbox" name="tags" value="news" /> News</label>
</fieldset>
<button type="submit">Save changes</button>`;

const COMPARATORS: Record<string, (a: unknown, b: unknown) => boolean> = {
  strict: Object.is,
  // Case and outer spaces do not count as a change.
  custom: (a, b) =>
    String(a).trim().toLowerCase() === String(b).trim().toLowerCase(),
};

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
    { name: 'include', label: 'alwaysInclude', type: 'text', default: 'id' },
    {
      name: 'compare',
      label: 'Comparator (isEqual)',
      type: 'select',
      default: 'deep',
      options: ['deep', 'strict', 'custom'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: demoSources(
    fields,
    "form.submitMode = 'dirty';\nform.alwaysInclude = ['id'];\nform.onSubmit = (changes) => patch(changes);",
  ),
  async render(target, values) {
    let payload: unknown = null;
    const compare = COMPARATORS[String(values['compare'])];
    const include = String(values['include'] ?? 'id')
      .split(',')
      .map((path) => path.trim())
      .filter(Boolean);
    await renderFormDemo(target, {
      fields,
      properties: {
        submitMode: values['dirty'] === false ? 'all' : 'dirty',
        // The id alone is still something to send, so it is left out to skip.
        alwaysInclude: values['skip'] === true ? [] : include,
        ...(compare && { isEqual: compare }),
        emptyDirtySubmit: values['skip'] === true ? 'skip' : 'send',
        onSubmit: (sent) => (payload = sent),
      },
      panel: (form) => ({ dirtyFields: form.dirtyFields, payload }),
    });
  },
};

export default example;
