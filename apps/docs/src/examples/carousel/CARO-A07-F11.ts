import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F11',
  'Skip-past-carousel bypass option for large multi-control galleries (skipCarouselHref)',
  'skipHref adds a link that appears on focus and jumps past the carousel. The property is skipHref.',
  {
    setup: ({ s, stage, log, button, el }) => {
      const after = el('p', 'Content after the carousel', {
        id: `after-${stage.className}`,
        tabindex: '-1',
      });
      stage.append(after);
      s.skipHref = `#${after.id}`;
      button('Focus the skip link', async () => {
        await s.updateComplete;
        const link = s.shadowRoot!.querySelector<HTMLElement>('.skip')!;
        link.focus();
        log(`${link.textContent} -> ${link.getAttribute('href')}`);
      });
    },
    code: "const after = el('p', 'Content after the carousel', { id: `after-${stage.className}`, tabindex: '-1' });\nstage.append(after);\ns.skipHref = `#${after.id}`;\nbutton('Focus the skip link', async () => { await s.updateComplete; const link = s.shadowRoot!.querySelector<HTMLElement>('.skip')!; link.focus(); log(`${link.textContent} -> ${link.getAttribute('href')}`); });",
  },
);
