import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F07',
  'Localized announcements',
  'Each step is added to the log, changed by the interceptor or muted.',
  {
    code: '{ onAnnounce: (text) => `[custom] ${text}` }',
    setup({ s, language, select, toggle, button, log }) {
      s.addEventListener('war-announcement', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      select('Locale', ['en', 'es'], 'en', (value) =>
        language.setLocale(value),
      );
      select('Politeness', ['polite', 'assertive'], 'polite', (value) =>
        language.setOptions({ announcementPoliteness: value as 'polite' }),
      );
      toggle('Intercept announcements', false, (value) =>
        language.setOptions({
          onAnnounce: value ? (text) => `[custom] ${text}` : undefined,
        }),
      );
      toggle('Mute announcements', false, (value) =>
        language.setOptions({ muteAnnouncements: value }),
      );
      button('Reset layout', () => language.applyLayoutReset());
    },
  },
);
