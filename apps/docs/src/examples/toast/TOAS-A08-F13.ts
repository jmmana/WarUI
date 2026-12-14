import { check, choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F13',
  title: 'Per-toast direction and language override',
  description: 'A toast can have its own language and direction.',
  expectedBehavior:
    'The Hebrew toast flips its text; in content-only mode the controls keep the page direction.',
  controls: [
    choice('dir', 'dir', 'rtl', ['ltr', 'rtl', 'auto']),
    text('lang', 'lang', 'he'),
    check('contentOnly', 'Content only (chrome follows page)', false),
  ],
  code: "toast('שלום עולם', { lang: 'he', contentDir: 'rtl', chromeDir: 'ltr' });",
  run({ toast, button, values }) {
    button('English and Hebrew', () => {
      toast('Plain English toast', { duration: 0 });
      toast('שלום, זו הודעה בעברית', {
        lang: String(values.lang),
        ...(values.contentOnly
          ? {
              contentDir: String(values.dir) as 'ltr' | 'rtl',
              chromeDir: 'ltr' as const,
            }
          : { dir: String(values.dir) as 'ltr' | 'rtl' }),
        duration: 0,
        closeButton: 'always',
      });
    });
  },
});
