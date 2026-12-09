import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F09',
  'Locale-aware currency & discount badge formatting on product slides',
  'format() shows prices in the currency of the carousel.',
  {
    setup: async ({ s, log, button }) => {
      const { html } = await import('lit');
      s.replaceChildren();
      s.renderItem = (item) =>
        html`<div style="padding:2rem;border:1px solid">
          ${item.name} ${s.format(item.price)}
          <mark
            >${new Intl.NumberFormat(s.language, { style: 'percent' }).format(-(item.off as number))}</mark
          >
        </div>`;
      s.items = [{ id: 'a', name: 'Lamp', price: 1234.5, off: 0.2 }];
      for (const [locale, currency] of [
        ['en-US', 'USD'],
        ['de-DE', 'EUR'],
        ['ja-JP', 'JPY'],
      ] as const)
        button(currency, async () => {
          s.locale = locale;
          s.currency = currency;
          s.requestUpdate();
          await new Promise((done) => setTimeout(done, 100));
          log(
            s
              .shadowRoot!.querySelector('.slide')!
              .textContent!.replace(/\s+/g, ' ')
              .trim(),
          );
        });
    },
    code: "const { html } = await import('lit');\ns.replaceChildren();\ns.renderItem = (item) => html`<div style=\"padding:2rem;border:1px solid\">${item.name} ${s.format(item.price)} <mark>${new Intl.NumberFormat(s.language, { style: 'percent' }).format(-(item.off as number))}</mark></div>`;\ns.items = [{ id: 'a', name: 'Lamp', price: 1234.5, off: 0.2 }];\nfor (const [locale, currency] of [['en-US', 'USD'], ['de-DE', 'EUR'], ['ja-JP', 'JPY']] as const) button(currency, async () => { s.locale = locale; s.currency = currency; s.requestUpdate(); await new Promise((done) => setTimeout(done, 100)); log(s.shadowRoot!.querySelector('.slide')!.textContent!.replace(/\\s+/g, ' ').trim()); });",
  },
);
