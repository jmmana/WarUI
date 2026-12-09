import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F08',
  'Localized slide date/event metadata formatting (Intl.DateTimeFormat & regional calendars)',
  'format() renders dates for the locale and calendar of the carousel, inside renderItem.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren();
      s.renderItem = (item) =>
        el('div', `${item.name}: ${s.format(item.date)}`, {
          style: 'padding:2rem;border:1px solid',
        });
      s.items = [
        { id: 'a', name: 'Fair', date: new Date(2027, 2, 14) },
        { id: 'b', name: 'Concert', date: new Date(2027, 5, 2) },
      ];
      const offer = (locale: string, calendar: string) =>
        button(`${locale} ${calendar}`, async () => {
          s.locale = locale;
          s.calendar = calendar;
          s.requestUpdate();
          await new Promise((done) => setTimeout(done, 100));
          log(s.shadowRoot!.querySelector('.slide')!.textContent!.trim());
        });
      offer('en', 'gregory');
      offer('es', 'gregory');
      offer('th', 'buddhist');
      offer('ar-SA', 'islamic-umalqura');
    },
    code: "s.replaceChildren();\ns.renderItem = (item) => el('div', `${item.name}: ${s.format(item.date)}`, { style: 'padding:2rem;border:1px solid' });\ns.items = [{ id: 'a', name: 'Fair', date: new Date(2027, 2, 14) }, { id: 'b', name: 'Concert', date: new Date(2027, 5, 2) }];\nconst offer = (locale: string, calendar: string) => button(`${locale} ${calendar}`, async () => { s.locale = locale; s.calendar = calendar; s.requestUpdate(); await new Promise((done) => setTimeout(done, 100)); log(s.shadowRoot!.querySelector('.slide')!.textContent!.trim()); });\noffer('en', 'gregory');\noffer('es', 'gregory');\noffer('th', 'buddhist');\noffer('ar-SA', 'islamic-umalqura');",
  },
);
