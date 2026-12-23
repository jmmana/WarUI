import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a02f07-text', 'Text', 'text')}
${field('a02f07-number', 'Number', 'number', 'type="number"')}
${field('a02f07-range', 'Range', 'range', 'type="range"')}
${field('a02f07-date', 'Date', 'date', 'type="date"')}
<div><label for="a02f07-size">Size</label><select id="a02f07-size" name="size"><option value="">Choose</option><option>Small</option><option>Large</option></select></div>
<div><label for="a02f07-tags">Tags</label><select id="a02f07-tags" name="tags" multiple><option>new</option><option>sale</option><option disabled>gone</option></select></div>
<fieldset><legend>Plan</legend>
  <label><input type="radio" name="plan" value="free" /> Free</label>
  <label><input type="radio" name="plan" value="pro" /> Pro</label>
</fieldset>
<div><label><input type="checkbox" name="terms" /> Terms</label></div>
<fieldset><legend>Topics</legend>
  <label><input type="checkbox" name="topics" value="rpa" /> Automation</label>
  <label><input type="checkbox" name="topics" /> No value</label>
</fieldset>
${field('a02f07-file', 'File', 'file', 'type="file"')}`;

const describeValue = (value: unknown): string =>
  typeof FileList !== 'undefined' && value instanceof FileList
    ? `FileList of ${value.length}`
    : `${JSON.stringify(value)} (${Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value})`;

const example: Example = {
  featureId: 'FORM-A02-F07',
  title: 'Native input types',
  description:
    'One box is a boolean and several are a list; radios give the value or null; a multiple select gives a list in order; numbers and ranges give text (unless they start as a number or use valueAsNumber); a file input gives its FileList.',
  expectedBehavior: 'Each control shows its value and type.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'checkboxMode of terms',
      type: 'select',
      default: 'auto',
      options: ['auto', 'boolean', 'array'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'showType',
      label: 'Show the types',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.fields = { terms: { checkboxMode: 'array', value: 'yes' } };",
  ),
  async render(target, values) {
    const mode = String(values['mode'] ?? 'auto') as
      'auto' | 'boolean' | 'array';
    await renderFormDemo(target, {
      fields,
      properties: { fields: { terms: { checkboxMode: mode, value: 'yes' } } },
      actions: { Reset: (form) => form.reset() },
      panel: (form) =>
        values['showType'] === false
          ? form.getValues()
          : Object.fromEntries(
              Object.entries(form.getValues()).map(([key, value]) => [
                key,
                describeValue(value),
              ]),
            ),
    });
  },
};

export default example;
