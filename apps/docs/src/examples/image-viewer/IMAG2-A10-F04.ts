import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref follows its events.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarImageViewer }, { createApp, defineComponent, h, ref }] =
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
                h(WarImageViewer, {
                  label: 'Framework viewer',
                  items: [
                    {
                      src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22teal%22/%3E%3C/svg%3E',
                      alt: 'One',
                    },
                    {
                      src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22orange%22/%3E%3C/svg%3E',
                      alt: 'Two',
                    },
                  ],
                  onChange: () => count.value++,
                } as never),
                h('p', `Vue ref: ${count.value} events`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarImageViewer }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nstage.replaceChildren();\nconst host = el('div');\nstage.append(host);\ncreateApp(defineComponent({ setup() { const count = ref(0); return () => h('div', [h(WarImageViewer, { label: 'Framework viewer', items: [{ src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22teal%22/%3E%3C/svg%3E', alt: 'One' }, { src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22orange%22/%3E%3C/svg%3E', alt: 'Two' }], onChange: () => count.value++ } as never), h('p', `Vue ref: ${count.value} events`)]); } })).mount(host);",
  },
);
