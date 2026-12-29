import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F20',
  'Titles inside sentences',
  'A Hebrew title does not reorder the sentence that announces it.',
  {
    code: '{ bidiIsolateParams: true }',
    setup({ s, language, select, field, toggle, log, button }) {
      const draw = (title: string) => {
        s.items = s.items.map((p, i) => (i ? p : { ...p, title }));
      };
      s.addEventListener('war-announcement', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      select('Dashboard dir', ['ltr', 'rtl'], 'ltr', (value) =>
        language.setDir(value as 'rtl'),
      );
      field('Title', 'שיווק', draw);
      toggle('Isolate params', true, (value) =>
        language.setOptions({ bidiIsolateParams: value }),
      );
      button('Announce', () => {
        const text = s as unknown as {
          text(key: string, values: object): string;
          speak(message: string): void;
        };
        const title = s.items[0]!.title!;
        text.speak(text.text('dashMoved', { title, x: 2, y: 1 }));
      });
      draw('שיווק');
    },
  },
);
