import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F03',
  'Vue Adapter: v-model:activeStep',
  'The Vue wrapper keeps a ref in step through the event. There is no v-model on activeStep.',
  {
    setup: async ({ s, stage, el }) => {
      const [{ WarStepper }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      s.remove();
      const host = el('div');
      stage.append(host);
      createApp(
        defineComponent({
          setup() {
            const index = ref(0);
            return () =>
              h('div', [
                h(WarStepper, {
                  steps: [
                    { id: 'a', label: 'One', content: 'First' },
                    { id: 'b', label: 'Two', content: 'Second' },
                  ],
                  actions: true,
                  activeStep: index.value,
                  onStepChange: (event: Event) =>
                    (index.value = (
                      event as CustomEvent<{ to: number }>
                    ).detail.to),
                } as never),
                h('p', `Vue ref: ${index.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarStepper }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\ns.remove();\nconst host = el('div');\nstage.append(host);\ncreateApp(defineComponent({\n  setup() {\n    const index = ref(0);\n    return () => h('div', [h(WarStepper, { steps: [{ id: 'a', label: 'One', content: 'First' }, { id: 'b', label: 'Two', content: 'Second' }], actions: true, activeStep: index.value, onStepChange: (event: Event) => (index.value = (event as CustomEvent<{ to: number }>).detail.to) } as never), h('p', `Vue ref: ${index.value}`)]);\n  },\n})).mount(host);",
  },
);
