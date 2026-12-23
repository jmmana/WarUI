import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a01f26-story', 'Story', 'story')}
${field('a01f26-secret', 'Password (never stored)', 'password', 'type="password"')}`;

const example: Example = {
  featureId: 'FORM-A01-F26',
  title: 'Local drafts',
  description:
    'persist saves a draft to localStorage, sessionStorage or your own Storage after debounceMs, drops it after ttl and brings it back on return. Nothing is stored unless you set it; passwords never are.',
  expectedBehavior:
    'With persistence on, type and press Reload demo: the text returns with a Draft restored banner. Clear draft removes it.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'persist', label: 'Persistence', type: 'checkbox', default: false },
    {
      name: 'storage',
      label: 'Storage',
      type: 'select',
      default: 'session',
      options: ['session', 'local'].map((value) => ({ value, label: value })),
    },
    {
      name: 'ttl',
      label: 'Time to live (minutes)',
      type: 'number',
      default: 60,
      min: 1,
      max: 1440,
    },
  ],
  sources: demoSources(
    fields,
    "form.persist = { storage: 'local', key: 'application', debounceMs: 500, ttl: 3_600_000 };\nform.onDraftRestored = (values) => console.log(values);\nawait form.clearDraft();",
  ),
  async render(target, values) {
    const persist =
      values['persist'] === true
        ? {
            storage:
              values['storage'] === 'local'
                ? ('local' as const)
                : ('session' as const),
            key: 'warui-demo-a01f26',
            debounceMs: 200,
            ttl: Number(values['ttl'] ?? 60) * 60_000,
          }
        : undefined;
    const draw = async (): Promise<void> => {
      await renderFormDemo(target, {
        fields,
        properties: { initialValues: { story: '' }, persist },
        actions: {
          'Reload demo': () => void draw(),
          'Clear draft': (form, say) =>
            form.clearDraft().then(() => say('Draft cleared')),
        },
        panel: (form) => ({
          values: { story: form.formState.values['story'] },
          isDirty: form.isDirty,
        }),
      });
    };
    await draw();
  },
};

export default example;
