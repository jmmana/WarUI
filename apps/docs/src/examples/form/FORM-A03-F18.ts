import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a03f18-start', 'Start date', 'start', 'type="date"')}
${field('a03f18-end', 'End date', 'end', 'type="date"')}`;

const example: Example = {
  featureId: 'FORM-A03-F18',
  title: 'Dependent fields',
  description:
    'fields[path].dependsOn names the fields that make this one be checked again, through chains, with the reason "dependency". A field never checked is left alone unless revalidateDependents is "always". A circle or a missing field is reported with war-form-dependency-error. context.getValue() reads the other value.',
  expectedBehavior:
    'Change Start after End was checked: End is checked again. With dependsOn off, its message stays stale until End is edited.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'depends', label: 'dependsOn', type: 'checkbox', default: true },
    {
      name: 'validated',
      label: 'only a dependent already checked',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.fields = { end: { dependsOn: ['start'] } };\nform.validators = {\n  end: (value, context) => (value > context.getValue('start') ? null : 'End must be after start.'),\n};",
  ),
  async render(target, values) {
    const dependsOn = values['depends'] === false ? [] : ['start'];
    const log: string[] = [];
    const graph = createElement(target, 'p', { 'data-graph': '' });
    graph.textContent = dependsOn.length
      ? 'Dependencies: start → end'
      : 'Dependencies: none';
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        revalidateDependents:
          values['validated'] === false ? 'always' : 'validated',
        fields: { end: { dependsOn } },
        validators: {
          end: (
            value: unknown,
            context: { getValue: (path: string) => unknown },
          ) =>
            String(value) > String(context.getValue('start'))
              ? null
              : 'End must be after start.',
        },
      },
      panel: (element) => ({ log, errors: element.getErrors() }),
    });
    form.addEventListener('war-form-field-validated', (event) => {
      const { path, reason } = (
        event as CustomEvent<{ path: string; reason: string }>
      ).detail;
      log.push(`${path}: ${reason}`);
    });
    target.append(graph);
  },
};

export default example;
