import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f08-name', 'Name', 'name', 'value="Ana" required')}
${field('a12f08-street', 'Street', 'street', 'required')}
${field('a12f08-zip', 'Postcode', 'postcode', 'required')}
<button type="submit">Ship</button>`;

const example: Example = {
  featureId: 'FORM-A12-F08',
  title: 'Validation gate on submit',
  description:
    'A submit runs every check and touches every field. With any error the handler is not called, the first invalid field gets focus and `onInvalidSubmit(report, values)` runs. `submitCount` counts every attempt.',
  expectedBehavior:
    'Both messages show, focus moves to Street, and nothing is sent until all pass.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'focus',
      label: 'focusFirstInvalid',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'touchAll',
      label: 'touchAllOnSubmit',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'remote',
      label: 'Async check (1s)',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    'form.focusFirstInvalid = true;\nform.onSubmit = (values) => ship(values);\nform.onInvalidSubmit = (report, values) => track(report.errors);',
  ),
  async render(target, values) {
    let sent = 0;
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        focusFirstInvalid: values['focus'] !== false,
        touchAllOnSubmit: values['touchAll'] !== false,
        ...(values['remote'] === true && {
          formAsyncValidators: [
            async () => {
              await sleep(1000);
              return undefined;
            },
          ],
        }),
        onSubmit: () => void sent++,
      },
      panel: (element) => ({
        submitCount: element.submitCount,
        acceptedSubmitCount: element.formState.acceptedSubmitCount ?? 0,
        pending: element.pending,
        touched: ['name', 'street', 'postcode'].filter(
          (name) => element.getFieldState?.(name).touched,
        ),
        sent,
      }),
    });
    const stopped = createElement(target, 'p', { 'data-report': '' });
    form.after(stopped);
    form.onInvalidSubmit = (report, sentValues) => {
      const names = Object.keys(report.errors).join(', ');
      stopped.textContent = `Stopped: ${names}. Name was "${String(sentValues['name'])}".`;
    };
  },
};

export default example;
