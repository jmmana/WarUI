import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref follows its events.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarSignaturePad }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      stage.replaceChildren();
      const host = el('div');
      stage.append(host);
      createApp(
        defineComponent({
          setup() {
            const count = ref(0);
            return () =>
              h('div', [
                h(WarSignaturePad, {
                  label: 'Framework pad',
                  onChange: () => count.value++,
                } as never),
                h('p', `Vue ref: ${count.value} events`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarSignaturePad }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nstage.replaceChildren();\nconst host = el('div');\nstage.append(host);\ncreateApp(defineComponent({ setup() { const count = ref(0); return () => h('div', [h(WarSignaturePad, { label: 'Framework pad', onChange: () => count.value++ } as never), h('p', `Vue ref: ${count.value} events`)]); } })).mount(host);",
  },
);
