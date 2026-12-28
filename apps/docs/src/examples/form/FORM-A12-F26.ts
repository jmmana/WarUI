import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f26-name', 'File name', 'name', 'value="video.mp4"')}
<p><label for="a12f26-bar">Upload</label> <progress id="a12f26-bar" max="1" value="0"></progress></p>
<button type="submit">Upload</button>`;

const example: Example = {
  featureId: 'FORM-A12-F26',
  title: 'Upload progress',
  description:
    'The handler calls `context.reportProgress(0..1)`; the form shows it as `submitProgress` and `onSubmitProgress`. It is kept between 0 and 1, never goes back, starts again with each send and is read aloud at 25, 50 and 75%.',
  expectedBehavior: 'The bar fills while the upload runs.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'step', label: 'Step (ms)', type: 'number', default: 500 },
  ],
  sources: demoSources(
    fields,
    'form.onSubmit = async (values, { reportProgress }) => {\n  for (let part = 1; part <= 4; part++) reportProgress(part / 4);\n};\nform.onSubmitProgress = (value) => (bar.value = value);',
  ),
  async render(target, values) {
    const setBar = (value: number) =>
      (target.querySelector('progress')!.value = value);
    await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: 'keep',
        onSubmitProgress: setBar,
        onSubmit: async (_values, context) => {
          setBar(0);
          for (let part = 1; part <= 4; part++) {
            await sleep(Number(values['step'] ?? 500));
            context.reportProgress!(part / 4);
          }
        },
      },
      panel: (form) => ({
        submitProgress: form.submitProgress ?? null,
        submitStatus: form.formState.submitStatus,
      }),
    });
  },
};

export default example;
