import {
  devtools,
  type WarFormInspector,
} from '@warlockcode/warui/components/form/form-devtools';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const NAMES = Array.from({ length: 50 }, (_, index) => `cell${index + 1}`);
const fields = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(7rem,1fr));gap:0.5rem">${NAMES.map(
  (name) =>
    `<div><input name="${name}" aria-label="${name}" style="inline-size:100%" /></div>`,
).join('')}</div>`;

const example: Example = {
  featureId: 'FORM-A01-F18',
  title: 'Render isolation inspector',
  description:
    'devtools.renderInspector(form) is an opt-in, local tool: import it from war-form/form-devtools and it counts how often each field would render. Nothing is sent anywhere, and a page that does not import it pays nothing.',
  expectedBehavior:
    'Isolated: typing raises only the counter of that field. Whole form: every counter rises.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'isolated',
      label: 'Isolated subscriptions',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'highlight',
      label: 'Highlight renders',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    '<input name="cell1" />',
    "import { devtools } from '@warlockcode/warui/components/form/form-devtools';\nconst inspector = devtools.renderInspector(form, { isolated: true, highlight: true });\ninspector.counts;\ninspector.reset();\ninspector.stop();",
  ),
  async render(target, values) {
    let inspector: WarFormInspector | undefined;
    await renderFormDemo(target, {
      fields,
      actions: { 'Reset counters': () => inspector?.reset() },
      panel: () => ({
        rendersInTotal: Object.values(inspector?.counts ?? {}).reduce(
          (sum, count) => sum + count,
          0,
        ),
      }),
      setup: (form) => {
        inspector = devtools.renderInspector(form, {
          isolated: values['isolated'] !== false,
          highlight: values['highlight'] !== false,
        });
      },
    });
  },
};

export default example;
