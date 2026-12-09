import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref follows onChange.',
  {
    setup: async ({ d, stage, el }) => {
      const [{ WarAnchor }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div', '', { style: 'order:3' });
      stage.append(host);
      const box = d.container as HTMLElement;
      const items = [
        { id: 'usage', label: 'Usage' },
        { id: 'reference', label: 'Reference' },
      ];
      createApp(
        defineComponent({
          setup() {
            const active = ref('');
            return () =>
              h('div', [
                h(WarAnchor, {
                  label: 'Vue list',
                  items,
                  container: box,
                  onChange: (event: Event) =>
                    (active.value = (
                      event as CustomEvent<{ value: string }>
                    ).detail.value),
                } as never),
                h('p', `Vue state: ${active.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarAnchor }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div', '', { style: 'order:3' });\nstage.append(host);\nconst box = d.container as HTMLElement;\nconst items = [{ id: 'usage', label: 'Usage' }, { id: 'reference', label: 'Reference' }];\ncreateApp(defineComponent({ setup() {\n  const active = ref('');\n  return () => h('div', [h(WarAnchor, { label: 'Vue list', items, container: box, onChange: (event: Event) => (active.value = (event as CustomEvent<{ value: string }>).detail.value) } as never), h('p', `Vue state: ${active.value}`)]);\n} })).mount(host);",
  },
);
