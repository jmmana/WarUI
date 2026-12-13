import { check, choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F14',
  title: 'Locale-aware formatting hooks',
  description:
    'Format numbers, currency, dates and lists in the active locale.',
  expectedBehavior:
    'The toast text changes with the locale; the custom adapter marks its output.',
  controls: [
    choice('locale', 'Locale', 'en-US', [
      'en-US',
      'de-DE',
      'es-MX',
      'ja-JP',
      'ar-EG',
    ]),
    choice('currency', 'Currency', 'USD', ['USD', 'EUR', 'MXN']),
    check('adapter', 'Custom formatter adapter', false),
  ],
  code: "toast('Paid', { render: (ctx) => ctx.formatters.currency(1234.56, 'USD') });",
  run({ toast, button, create, toasterId, values }) {
    button('Payment received', () => {
      const custom = values.adapter;
      const store = create({
        id: toasterId,
        locale: String(values.locale),
        formatters: custom
          ? { currency: (v, c) => `[adapter] ${c} ${v.toFixed(2)}` }
          : undefined,
      });
      const format = store.formatters;
      toast.success('Payment', {
        duration: 0,
        render: () =>
          `Payment of ${format.currency(1234.56, String(values.currency))} received on ${format.date(new Date(2026, 2, 3))}; ${format.list(['A', 'B', 'C'])}`,
      });
    });
  },
});
