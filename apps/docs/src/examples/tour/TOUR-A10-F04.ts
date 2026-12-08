import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref follows the emitted event.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarTour }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div');
      stage.append(host);
      const data = [
        { title: 'Inside a framework', text: 'Press Next.' },
        { title: 'Second step' },
      ];
      createApp(
        defineComponent({
          setup() {
            const seen = ref('nothing yet');
            return () =>
              h('div', [
                h(WarTour, {
                  steps: data,
                  mode: 'inline',
                  opened: true,
                  onStepChange: (event: Event) =>
                    (seen.value = JSON.stringify(
                      (event as CustomEvent).detail,
                    ).slice(0, 60)),
                } as never),
                h('p', `Vue state: ${seen.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarTour }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div');\nstage.append(host);\nconst data = [{ title: 'Inside a framework', text: 'Press Next.' }, { title: 'Second step' }];\ncreateApp(defineComponent({ setup() {\n  const seen = ref('nothing yet');\n  return () => h('div', [h(WarTour, { steps: data, mode: 'inline', opened: true, onStepChange: (event: Event) => (seen.value = JSON.stringify((event as CustomEvent).detail).slice(0, 60)) } as never), h('p', `Vue state: ${seen.value}`)]);\n} })).mount(host);",
  },
);
