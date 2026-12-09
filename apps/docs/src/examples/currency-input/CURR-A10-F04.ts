import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F04',
  'Vue integration',
  'The Vue wrapper mounts and a ref follows the change event.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '10'],
      ],
    ],
    setup: ([f], target) => {
      const host = target.ownerDocument.createElement('div');
      f!.replaceWith(host);
      void (async () => {
        const [{ WarCurrencyInput }, { createApp, defineComponent, h, ref }] =
          await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
        createApp(
          defineComponent({
            setup() {
              const value = ref<number | null>(10);
              return () =>
                h('div', [
                  h(WarCurrencyInput, {
                    label: 'Vue amount',
                    value: value.value,
                    onChange: (
                      event: CustomEvent<{ value: number | null }>,
                    ) => {
                      value.value = event.detail.value;
                    },
                  } as never),
                  h('p', `Vue ref: ${value.value}`),
                ]);
            },
          }),
        ).mount(host);
      })();
    },
    check: {
      run: async () => {
        for (
          let n = 0;
          n < 100 && !document.body.textContent!.includes('Vue ref: 10');
          n++
        )
          await new Promise((r) => setTimeout(r, 20));
        return document.body.textContent!;
      },
      expect: 'Vue ref: 10',
    },
  },
);
