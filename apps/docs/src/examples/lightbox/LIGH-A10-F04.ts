import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and refs stay in sync.',
  {
    setup: async ({ s, stage, el }) => {
      const [{ WarLightbox }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div');
      stage.append(host);
      const items = s.items;
      createApp(
        defineComponent({
          setup() {
            const index = ref(0);
            const opened = ref(false);
            return () =>
              h('div', [
                h(
                  'button',
                  { type: 'button', onClick: () => (opened.value = true) },
                  'Open Vue viewer',
                ),
                h(WarLightbox, {
                  items,
                  mode: 'dock',
                  opened: opened.value,
                  onClose: () => (opened.value = false),
                  onChange: (event: Event) =>
                    (index.value = (
                      event as CustomEvent<{ index: number }>
                    ).detail.index),
                } as never),
                h('p', `Vue state: slide ${index.value + 1}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarLightbox }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div');\nstage.append(host);\nconst items = s.items;\ncreateApp(defineComponent({ setup() {\n  const index = ref(0);\n  const opened = ref(false);\n  return () => h('div', [h('button', { type: 'button', onClick: () => (opened.value = true) }, 'Open Vue viewer'), h(WarLightbox, { items, mode: 'dock', opened: opened.value, onClose: () => (opened.value = false), onChange: (event: Event) => (index.value = (event as CustomEvent<{ index: number }>).detail.index) } as never), h('p', `Vue state: slide ${index.value + 1}`)]);\n} })).mount(host);",
  },
);
