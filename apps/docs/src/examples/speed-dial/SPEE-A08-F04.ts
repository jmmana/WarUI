import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F04',
  'Vue 3 component & TypeScript definitions (@warui/vue WarSpeedDial)',
  'The Vue wrapper mounts and a ref follows onSelect.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarSpeedDial }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div', '', { style: 'margin-block-start:10rem' });
      stage.append(host);
      const actions = [{ id: 'one', label: 'One', icon: '1' }];
      createApp(
        defineComponent({
          setup() {
            const chosen = ref('');
            return () =>
              h('div', [
                h(WarSpeedDial, {
                  label: 'Vue dial',
                  icon: '+',
                  actions,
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
    code: "const [{ WarSpeedDial }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div', '', { style: 'margin-block-start:10rem' });\nstage.append(host);\nconst actions = [{ id: 'one', label: 'One', icon: '1' }];\ncreateApp(defineComponent({ setup() {\n  const chosen = ref('');\n  return () => h('div', [h(WarSpeedDial, { label: 'Vue dial', icon: '+', actions, onSelect: (event: Event) => (chosen.value = (event as CustomEvent<{ id: string }>).detail.id) } as never), h('p', `Vue state: ${chosen.value}`)]);\n} })).mount(host);",
  },
);
