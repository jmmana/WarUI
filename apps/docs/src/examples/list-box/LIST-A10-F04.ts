import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref stays in sync.',
  {
    attributes: [['label', 'Vue below']],
    setup: async ({ stage, el }) => {
      const [{ WarListBox }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div');
      stage.append(host);
      const items = ['One', 'Two', 'Three'];
      createApp(
        defineComponent({
          setup() {
            const value = ref('');
            return () =>
              h('div', [
                h(WarListBox, {
                  label: 'Vue list',
                  items,
                  onChange: (event: Event) =>
                    (value.value = (
                      event as CustomEvent<{ value: string[] }>
                    ).detail.value.join()),
                } as never),
                h('p', `Vue state: ${value.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarListBox }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div');\nstage.append(host);\nconst items = ['One', 'Two', 'Three'];\ncreateApp(defineComponent({ setup() {\n  const value = ref('');\n  return () => h('div', [h(WarListBox, { label: 'Vue list', items, onChange: (event: Event) => (value.value = (event as CustomEvent<{ value: string[] }>).detail.value.join()) } as never), h('p', `Vue state: ${value.value}`)]);\n} })).mount(host);",
  },
);
