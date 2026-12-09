import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref follows onSelect.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarDropdownButton }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div');
      stage.append(host);
      const items = [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ];
      createApp(
        defineComponent({
          setup() {
            const chosen = ref('');
            return () =>
              h('div', [
                h(WarDropdownButton, {
                  label: 'Vue menu',
                  items,
                  onSelect: (event: Event) =>
                    (chosen.value = (
                      event as CustomEvent<{ id: string }>
                    ).detail.id),
                } as never),
                h('p', `Vue state: ${chosen.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarDropdownButton }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div');\nstage.append(host);\nconst items = [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }];\ncreateApp(defineComponent({ setup() {\n  const chosen = ref('');\n  return () => h('div', [h(WarDropdownButton, { label: 'Vue menu', items, onSelect: (event: Event) => (chosen.value = (event as CustomEvent<{ id: string }>).detail.id) } as never), h('p', `Vue state: ${chosen.value}`)]);\n} })).mount(host);",
  },
);
