import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F07',
  'Large signature sets and lists',
  'Stored signatures show as thumbnails with names.',
  {
    attributes: [['pen-color', '#111827']],
    setup: async ({ s, stage, log, button, el }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      const grid = el('div');
      grid.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fill,minmax(9rem,1fr));gap:.5rem';
      stage.append(grid);
      button('Show 12 stored', async () => {
        const source = await s.toDataURL('image/svg+xml', { trim: true });
        grid.replaceChildren(
          ...Array.from({ length: 12 }, (_, i) => {
            const card = el('figure');
            card.append(
              el('img', '', {
                src: source,
                alt: `Signature ${i + 1}`,
                width: '120',
                loading: 'lazy',
              }),
              el(
                'figcaption',
                `Signer ${i + 1}, 2026-03-${String(i + 1).padStart(2, '0')}`,
              ),
            );
            return card;
          }),
        );
        log(`${grid.children.length} signatures`);
      });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nconst grid = el('div');\ngrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(9rem,1fr));gap:.5rem';\nstage.append(grid);\nbutton('Show 12 stored', async () => { const source = await s.toDataURL('image/svg+xml', { trim: true }); grid.replaceChildren(...Array.from({ length: 12 }, (_, i) => { const card = el('figure'); card.append(el('img', '', { src: source, alt: `Signature ${i + 1}`, width: '120', loading: 'lazy' }), el('figcaption', `Signer ${i + 1}, 2026-03-${String(i + 1).padStart(2, '0')}`)); return card; })); log(`${grid.children.length} signatures`); });",
  },
);
