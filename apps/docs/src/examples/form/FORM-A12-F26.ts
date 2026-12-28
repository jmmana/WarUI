import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f26-file', 'Video', 'video', 'type="file"')}
<p><label for="a12f26-bar">Upload</label> <progress id="a12f26-bar" max="1" value="0"></progress></p>
<button type="submit">Upload</button>`;

const PARTS = 4;

const example: Example = {
  featureId: 'FORM-A12-F26',
  title: 'Upload progress',
  description:
    'The handler calls `context.reportProgress(0..1)`; the form shows it as `submitProgress` and `onSubmitProgress`. It is kept between 0 and 1, never goes back, starts again with each send and is read aloud at 25, 50 and 75%. A handler that never reports leaves it unset, so a bar stays indeterminate.',
  expectedBehavior:
    'The bar fills while the upload runs. Abort puts it back to zero.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'size', label: 'File size (MB)', type: 'number', default: 20 },
    { name: 'speed', label: 'Speed (MB/s)', type: 'number', default: 10 },
    {
      name: 'bar',
      label: 'Determinate bar',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    'form.onSubmit = async (values, { reportProgress }) => {\n  for (let part = 1; part <= 4; part++) reportProgress(part / 4);\n};\nform.onSubmitProgress = (value) => (bar.value = value);',
  ),
  async render(target, values) {
    const determinate = values['bar'] !== false;
    const size = Number(values['size'] ?? 20);
    const speed = Number(values['speed'] ?? 10) || 1;
    const setBar = (value?: number) => {
      const bar = target.querySelector('progress')!;
      if (value === undefined) bar.removeAttribute('value');
      else bar.value = value;
    };
    await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: 'keep',
        onSubmitProgress: setBar,
        onSubmit: async (_values, { reportProgress, signal }) => {
          setBar(determinate ? 0 : undefined);
          for (let part = 1; part <= PARTS && !signal.aborted; part++) {
            await sleep((size / speed / PARTS) * 1000);
            if (determinate) reportProgress!(part / PARTS);
          }
          if (!determinate) setBar(1);
        },
        onSubmitAbort: () => setBar(0),
      },
      actions: { Abort: (form) => form.abortSubmit?.() },
      panel: (form) => ({
        submitProgress: form.submitProgress ?? null,
        submitStatus: form.formState.submitStatus,
      }),
    });
  },
};

export default example;
