import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F04',
  'Vue 3 Composition API components (<WarSplitButton>, <WarMenuItem>) with v-model:open',
  'The Vue component mounts and v-model:open follows the menu.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarSplitButton }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = el('div');
      stage.append(host);
      const items = [{ id: 'publish', label: 'Publish' }];
      createApp(
        defineComponent({
          setup() {
            const open = ref(false);
            return () =>
              h('div', [
                h(WarSplitButton, {
                  label: 'Vue split',
                  items,
                  open: open.value,
                  'onUpdate:open': (value: boolean) => (open.value = value),
                } as never),
                h('p', `Vue open: ${open.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarSplitButton }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\nconst host = el('div');\nstage.append(host);\nconst items = [{ id: 'publish', label: 'Publish' }];\ncreateApp(defineComponent({ setup() {\n  const open = ref(false);\n  return () => h('div', [h(WarSplitButton, { label: 'Vue split', items, open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) } as never), h('p', `Vue open: ${open.value}`)]);\n} })).mount(host);",
  },
);
