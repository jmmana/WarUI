import { choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F21',
  title: 'Script-aware reading-time duration',
  description: 'duration auto reads the text and its script.',
  expectedBehavior:
    'The computed duration grows with the text and differs by script; values stay within min and max.',
  controls: [
    choice('locale', 'Locale', 'en', ['en', 'de', 'ja']),
    choice('repeat', 'Text length', '1', ['1', '2', '4']),
    text('wpm', 'Words per minute', '200'),
    text('min', 'minDuration', '2000'),
    text('max', 'maxDuration', '15000'),
  ],
  code: "toast(text, { duration: 'auto' });\ncreateToaster({ readingRates: { wpm: 180, cps: 6 } });",
  run({ toast, button, log, create, toasterId, values }) {
    button('Show with duration auto', () => {
      create({
        id: toasterId,
        minDuration: Number(values.min),
        maxDuration: Number(values.max),
        readingRates: { wpm: Number(values.wpm), cps: 7 },
      });
      const samples: Record<string, string> = {
        en: 'Your changes were saved and shared with the whole team.',
        de: 'Ihre Änderungen wurden gespeichert und mit dem gesamten Team geteilt.',
        ja: '変更内容は保存され、チーム全体に共有されました。',
      };
      const text =
        String(values.locale) in samples
          ? samples[String(values.locale)]!.repeat(Number(values.repeat))
          : '';
      const handle = toast(text, {
        duration: 'auto',
        lang: String(values.locale),
      });
      log(
        `${values.locale}: ${toast.getSnapshot().find((t) => t.id === handle.id)?.duration} ms`,
      );
    });
  },
});
