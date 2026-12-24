import type { WarFormTopic } from '@warlockcode/warui/components/form/war-form';
import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f17-name', 'Name', 'name')}
<button type="submit" data-save>Save</button>`;

const TOPICS: WarFormTopic[] = ['values', 'dirty', 'touched', 'status'];

const example: Example = {
  featureId: 'FORM-A01-F17',
  title: 'Subscribing to state slices',
  description:
    'subscribe(listener, { topics }) calls only for values, dirty, touched or status changes; with no topics, for all.',
  expectedBehavior:
    'With only dirty chosen, typing more in a dirty field does not count; it counts when isDirty flips.',
  element: 'war-form',
  status: 'stable',
  controls: TOPICS.map((name) => ({
    name,
    label: `Topic: ${name}`,
    type: 'checkbox' as const,
    default: name === 'dirty',
  })),
  sources: demoSources(
    fields,
    "form.subscribe((state) => save.setAttribute('aria-disabled', String(!state.isDirty)), {\n  topics: ['dirty'],\n});",
  ),
  async render(target, values) {
    const topics = TOPICS.filter((topic) => values[topic] ?? topic === 'dirty');
    let renders = 0;
    await renderFormDemo(target, {
      fields,
      panel: () => ({ topics, renders }),
      setup: (form) => {
        const save = form.querySelector('[data-save]')!;
        save.setAttribute('aria-disabled', 'true');
        form.subscribe(
          (state) => {
            renders++;
            save.setAttribute('aria-disabled', String(!state.isDirty));
          },
          { topics },
        );
      },
    });
  },
};

export default example;
