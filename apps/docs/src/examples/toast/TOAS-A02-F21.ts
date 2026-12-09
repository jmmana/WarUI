import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F21',
  title: 'Internationalized and bidirectional content',
  description: 'Per-toast dir and lang for mixed-language pages.',
  expectedBehavior:
    'The Arabic toast lays out right to left even in a left-to-right page.',
  code: "toast('مرحبا', { dir: 'rtl', lang: 'ar', description: 'تم الحفظ' });",
  run({ toast, button }) {
    button('Arabic (rtl)', () =>
      toast.success('تم الحفظ', {
        description: 'تم حفظ التغييرات',
        dir: 'rtl',
        lang: 'ar',
      }),
    );
    button('Japanese', () => toast.info('保存しました', { lang: 'ja' }));
    button('Auto direction', () => toast('שלום world', { dir: 'auto' }));
  },
});
