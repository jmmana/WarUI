import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F06',
  'Multi-script CJK & Arabic slide caption typography & line-height safety',
  'With a CJK or Arabic lang, slides get more line height and can break long words.',
  {
    setup: ({ s, log, button, el }) => {
      const lines = {
        ja: '春の京都を歩く旅。寺院と庭園をゆっくりと巡ります。',
        ar: 'رحلة ربيعية في المدينة القديمة بين الحدائق',
        en: 'A spring walk through the old town',
      };
      const card = el('div', lines.en, {
        style: 'padding:2rem;border:1px solid',
      });
      s.replaceChildren(card);
      for (const [lang, text] of Object.entries(lines))
        button(lang, async () => {
          s.lang = lang;
          card.textContent = text;
          await s.updateComplete;
          log(`${lang}: line height ${getComputedStyle(card).lineHeight}`);
        });
    },
    code: "const lines = { ja: '春の京都を歩く旅。寺院と庭園をゆっくりと巡ります。', ar: 'رحلة ربيعية في المدينة القديمة بين الحدائق', en: 'A spring walk through the old town' };\nconst card = el('div', lines.en, { style: 'padding:2rem;border:1px solid' });\ns.replaceChildren(card);\nfor (const [lang, text] of Object.entries(lines)) button(lang, async () => { s.lang = lang; card.textContent = text; await s.updateComplete; log(`${lang}: line height ${getComputedStyle(card).lineHeight}`); });",
  },
);
