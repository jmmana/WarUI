import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F06',
  'Vue 3 Composition API components (<WarCarousel>, <WarCarouselItem>) with v-model:activeIndex',
  'The Vue wrapper keeps a ref in step through activeIndex and onSlideChange. There is no item component and no v-model on activeIndex.',
  {
    setup: async ({ s, stage, el }) => {
      const [{ WarCarousel }, { createApp, defineComponent, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      s.remove();
      const host = el('div');
      stage.append(host);
      createApp(
        defineComponent({
          setup() {
            const index = ref(0);
            return () =>
              h('div', [
                h(
                  WarCarousel,
                  {
                    label: 'Vue',
                    activeIndex: index.value,
                    onSlideChange: (event: Event) =>
                      (index.value = (
                        event as CustomEvent<{ index: number }>
                      ).detail.index),
                  } as never,
                  {
                    default: () =>
                      ['One', 'Two', 'Three'].map((name) =>
                        h(
                          'div',
                          { style: 'padding:2rem;border:1px solid' },
                          name,
                        ),
                      ),
                  },
                ),
                h('p', `Vue ref: ${index.value}`),
              ]);
          },
        }),
      ).mount(host);
    },
    code: "const [{ WarCarousel }, { createApp, defineComponent, h, ref }] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);\ns.remove();\nconst host = el('div');\nstage.append(host);\ncreateApp(defineComponent({\n  setup() {\n    const index = ref(0);\n    return () => h('div', [\n      h(WarCarousel, { label: 'Vue', activeIndex: index.value, onSlideChange: (event: Event) => (index.value = (event as CustomEvent<{ index: number }>).detail.index) } as never, { default: () => ['One', 'Two', 'Three'].map((name) => h('div', { style: 'padding:2rem;border:1px solid' }, name)) }),\n      h('p', `Vue ref: ${index.value}`),\n    ]);\n  },\n})).mount(host);",
  },
);
