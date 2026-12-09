import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F08',
  'Localized slide date/event metadata formatting (Intl.DateTimeFormat & regional calendars)',
  'format() renders dates for the locale and calendar of the carousel, inside renderItem.',
  {
    setup: async ({ s, log, button, show }) => {
      const { html } = await import('lit');
      s.replaceChildren();
      s.renderItem = (item) =>
        html`<div style="padding:2rem;border:1px solid">
          ${item.name}: ${s.format(item.date)}
        </div>`;
      s.items = [
        { id: 'a', name: 'Fair', date: new Date(2027, 2, 14) },
        { id: 'b', name: 'Concert', date: new Date(2027, 5, 2) },
      ];
      const show = (locale: string, calendar: string) =>
        button(`${locale} ${calendar}`, async () => {
          s.locale = locale;
          s.calendar = calendar;
          s.requestUpdate();
          await new Promise((done) => setTimeout(done, 100));
          log(s.shadowRoot!.querySelector('.slide')!.textContent!.trim());
        });
      show('en', 'gregory');
      show('es', 'gregory');
      show('th', 'buddhist');
      show('ar-SA', 'islamic-umalqura');
    },
    code: "const { html } = await import('lit');\ns.replaceChildren();\ns.renderItem = (item) => html`<div style=\"padding:2rem;border:1px solid\">${item.name}: ${s.format(item.date)}</div>`;\ns.items = [{ id: 'a', name: 'Fair', date: new Date(2027, 2, 14) }, { id: 'b', name: 'Concert', date: new Date(2027, 5, 2) }];\nconst show = (locale: string, calendar: string) => button(`${locale} ${calendar}`, async () => { s.locale = locale; s.calendar = calendar; s.requestUpdate(); await new Promise((done) => setTimeout(done, 100)); log(s.shadowRoot!.querySelector('.slide')!.textContent!.trim()); });\nshow('en', 'gregory');\nshow('es', 'gregory');\nshow('th', 'buddhist');\nshow('ar-SA', 'islamic-umalqura');",
  },
);
