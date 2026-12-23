import type { WarFormStore } from '@warlockcode/warui/components/form/form-store';
import { createFormStore } from '@warlockcode/warui/components/form/form-store';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a01f27-name', 'Name', 'name')}
<h4 id="a01f27-state">Store state</h4><pre data-store aria-labelledby="a01f27-state"></pre>`;

const example: Example = {
  featureId: 'FORM-A01-F27',
  title: 'Headless form store',
  description:
    'createFormStore(options) holds values, flags, lists, snapshots and subscriptions with no element. store.bind(form) keeps a war-form in step; destroy() removes everything.',
  expectedBehavior:
    'The buttons change the store and a bound form follows. Unbound, the store keeps working and its panel keeps updating.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'bound',
      label: 'Bind UI to store',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "import { createFormStore } from '@warlockcode/warui/components/form/form-store';\nconst store = createFormStore({ initialValues: { name: 'Ada', tags: [] } });\nstore.subscribe((state) => console.log(state.values));\nawait store.setValue('name', 'Grace');\nconst unbind = store.bind(form);\nstore.destroy();",
  ),
  async render(target, values) {
    const store: WarFormStore = createFormStore({
      initialValues: { name: 'Ada', tags: [] },
    });
    let token = store.snapshot();
    await renderFormDemo(target, {
      fields,
      actions: {
        'Set name': () => store.setValue('name', 'Grace'),
        'Append a tag': () => store.fieldArray('tags').append('new'),
        'Take snapshot': () => (token = store.snapshot()),
        'Restore snapshot': () => token && store.restore(token),
        Reset: () => store.reset(),
      },
      panel: () => ({ bound: values['bound'] !== false }),
      setup: (form) => {
        const output = form.querySelector('[data-store]')!;
        const print = () =>
          (output.textContent = JSON.stringify(
            { values: store.formState.values, isDirty: store.isDirty },
            null,
            2,
          ));
        store.subscribe(print);
        print();
        if (values['bound'] !== false) store.bind(form);
      },
    });
  },
};

export default example;
