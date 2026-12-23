import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f11-city', 'Address city', 'address.city')}
${field('a01f11-email', 'Contact email', 'contact.email')}`;

const example: Example = {
  featureId: 'FORM-A01-F11',
  title: 'Immutable updates and structural sharing',
  description:
    'formState and subscribers get new objects only along the changed path. In development mode they are frozen; production skips freezing.',
  expectedBehavior:
    'Editing contact changes the root and contact references while address stays the same; writing into the state throws.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "form.subscribe((state, previous) => {\n  state.values.address === previous.values.address; // true unless address changed\n});",
  ),
  async render(target) {
    const { setDevMode } = await import('@warlockcode/warui/components/form/exports');
    setDevMode(true);
    let report: Record<string, string> = {};
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { address: { city: 'London' }, contact: { email: 'ada@example.com' } },
      },
      actions: {
        'Try to mutate': (form, say) => {
          try {
            (form.formState.values['address'] as { city: string }).city = 'x';
            say('The state was changed');
          } catch {
            say('Mutation threw: the state is read-only');
          }
        },
      },
      panel: () => report,
      setup: (form) => {
        form.subscribe((state, previous) => {
          const compare = (key: string) =>
            state.values[key] === previous.values[key] ? 'same' : 'changed';
          report = {
            root: state.values === previous.values ? 'same' : 'changed',
            address: compare('address'),
            contact: compare('contact'),
          };
        });
      },
    });
  },
};

export default example;
