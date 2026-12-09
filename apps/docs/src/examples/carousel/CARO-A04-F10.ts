import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F10',
  'Nested carousels isolation (inner card gallery inside outer feed carousel)',
  'Keys, drags and wheel events inside an inner carousel stay in it.',
  {
    setup: ({ s, log, button, el, make }) => {
      const inner = make({ label: 'Inner gallery' });
      const host = el('div', '', { style: 'padding:1rem;border:1px solid' });
      host.append(el('p', 'Outer slide 1 holds a gallery'), inner);
      s.replaceChildren(
        host,
        el('div', 'Outer slide 2', { style: 'padding:3rem;border:1px solid' }),
      );
      button('Arrow key inside', async () => {
        await inner.updateComplete;
        inner
          .shadowRoot!.querySelector('.track')!
          .dispatchEvent(
            new KeyboardEvent('keydown', {
              key: 'ArrowRight',
              bubbles: true,
              composed: true,
            }),
          );
        log(`inner ${inner.activeIndex + 1}, outer ${s.activeIndex + 1}`);
      });
    },
    code: "const inner = make({ label: 'Inner gallery' });\nconst host = el('div', '', { style: 'padding:1rem;border:1px solid' });\nhost.append(el('p', 'Outer slide 1 holds a gallery'), inner);\ns.replaceChildren(host, el('div', 'Outer slide 2', { style: 'padding:3rem;border:1px solid' }));\nbutton('Arrow key inside', async () => { await inner.updateComplete; inner.shadowRoot!.querySelector('.track')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true })); log(`inner ${inner.activeIndex + 1}, outer ${s.activeIndex + 1}`); });",
  },
);
