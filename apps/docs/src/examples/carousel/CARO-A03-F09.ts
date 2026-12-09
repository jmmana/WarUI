import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F09',
  'Custom navigation & pagination projection slots (slot="controls", slot="pagination")',
  'Your own controls and pagination replace the built-in ones.',
  {
    setup: ({ s, log, button, el }) => {
      const own = el('div', '', { slot: 'pagination' });
      const status = el('strong', `1 / 6`);
      const forward = el('button', 'Onward', { type: 'button' });
      forward.addEventListener('click', () => s.next());
      own.append(status, ' ', forward);
      s.append(own);
      s.arrows = false;
      s.addEventListener('war-slide-change', () => {
        status.textContent = `${s.activeIndex + 1} / ${s.slideTotal}`;
      });
      button('Use the custom button', () => {
        forward.click();
        log(status.textContent);
      });
    },
    code: "const own = el('div', '', { slot: 'pagination' });\nconst status = el('strong', `1 / 6`);\nconst forward = el('button', 'Onward', { type: 'button' });\nforward.addEventListener('click', () => s.next());\nown.append(status, ' ', forward);\ns.append(own);\ns.arrows = false;\ns.addEventListener('war-slide-change', () => { status.textContent = `${s.activeIndex + 1} / ${s.slideTotal}`; });\nbutton('Use the custom button', () => { forward.click(); log(status.textContent); });",
  },
);
