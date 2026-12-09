import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref follows the emitted event.',
  {
    setup: async ({ s, stage, el }) => {
      const [{ WarSplitter }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      s.remove();
      const host = el('div');
      stage.append(host);
      createApp(
        defineComponent({
          setup() {
            const moves = ref(0);
            return () =>
              h('div', [
                h(WarSplitter, {
                  panes: [
                    { title: 'One', text: 'First pane' },
                    { title: 'Two', text: 'Second pane' },
                  ],
                  onResizeEnd: () => moves.value++,
                } as never),
                h('p', `Vue ref: ${moves.value} moves`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarSplitter }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\ns.remove();\nconst host = el('div');\nstage.append(host);\ncreateApp(defineComponent({\n  setup() {\n    const moves = ref(0);\n    return () => h('div', [h(WarSplitter, { panes: [{ title: 'One', text: 'First pane' }, { title: 'Two', text: 'Second pane' }], onResizeEnd: () => moves.value++ } as never), h('p', `Vue ref: ${moves.value} moves`)]);\n  },\n})).mount(host);",
  },
);
