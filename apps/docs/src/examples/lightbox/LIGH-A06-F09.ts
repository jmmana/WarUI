import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F09',
  'Integration with galleries and grids',
  'A grid tile opens its picture, and closing returns focus without moving the page.',
  {
    attributes: [
      ['mode', 'overlay'],
      ['trigger', '.lb-grid button'],
      ['zoom-from-thumb', true],
    ],
    setup: ({ s, stage, doc, log, el }) => {
      const grid = el('div', '', {
        class: 'lb-grid',
        style: 'display:grid;grid-template-columns:repeat(4,5rem);gap:.25rem',
      });
      s.items.forEach((item, i) => {
        const tile = el('button', '', {
          type: 'button',
          'data-index': String(i),
          'aria-label': item.title!,
        });
        tile.append(el('img', '', { src: item.src!, alt: '', width: '64' }));
        grid.append(tile);
      });
      stage.append(grid);
      s.addEventListener('war-close', () =>
        setTimeout(() =>
          log(
            `focus back on: ${doc.activeElement?.getAttribute('aria-label')}`,
          ),
        ),
      );
    },
    code: "const grid = el('div', '', { class: 'lb-grid', style: 'display:grid;grid-template-columns:repeat(4,5rem);gap:.25rem' });\ns.items.forEach((item, i) => { const tile = el('button', '', { type: 'button', 'data-index': String(i), 'aria-label': item.title! }); tile.append(el('img', '', { src: item.src!, alt: '', width: '64' })); grid.append(tile); });\nstage.append(grid);\ns.addEventListener('war-close', () => setTimeout(() => log(`focus back on: ${doc.activeElement?.getAttribute('aria-label')}`)));",
  },
);
