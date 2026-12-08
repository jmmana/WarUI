import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref stays in sync.',
  {
    attributes: [['label', 'Vue below']],
    setup: async ({ stage, el }) => {
      const [{ WarInputGroup }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div');
      stage.append(host);
      createApp(
        defineComponent({
          setup() {
            const value = ref('');
            return () =>
              h('div', [
                h(WarInputGroup, {
                  label: 'Vue field',
                  onChange: (event: Event) =>
                    (value.value = (
                      event as CustomEvent<{ value: string }>
                    ).detail.value),
                } as never),
                h('p', `Vue state: ${value.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarInputGroup }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div');\nstage.append(host);\ncreateApp(defineComponent({ setup() { const value = ref(''); return () => h('div', [h(WarInputGroup, { label: 'Vue field', onChange: (event: Event) => (value.value = (event as CustomEvent<{ value: string }>).detail.value) } as never), h('p', `Vue state: ${value.value}`)]); } })).mount(host);",
  },
);
