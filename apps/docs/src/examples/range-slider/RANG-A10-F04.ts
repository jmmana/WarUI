import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref stays in sync.',
  {
    attributes: [['label', 'Vue below']],
    setup: async ({ stage, el }) => {
      const [{ WarRangeSlider }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div');
      stage.append(host);
      createApp(
        defineComponent({
          setup() {
            const value = ref('20,80');
            return () =>
              h('div', [
                h(WarRangeSlider, {
                  label: 'Vue range',
                  onChange: (event: Event) =>
                    (value.value = String(
                      (event as CustomEvent<{ value: unknown }>).detail.value,
                    )),
                } as never),
                h('p', `Vue state: ${value.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarRangeSlider }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div');\nstage.append(host);\ncreateApp(defineComponent({ setup() {\n  const value = ref('20,80');\n  return () => h('div', [h(WarRangeSlider, { label: 'Vue range', onChange: (event: Event) => (value.value = String((event as CustomEvent<{ value: unknown }>).detail.value)) } as never), h('p', `Vue state: ${value.value}`)]);\n} })).mount(host);",
  },
);
