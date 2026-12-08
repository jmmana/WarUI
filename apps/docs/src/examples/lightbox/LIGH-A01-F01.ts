import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F01',
  'Open from thumbnails',
  'Clicking a thumbnail opens that picture at full size.',
  {
    attributes: [['trigger', '.lb-a01 button']],
    setup: ({ s, stage, el }) => {
      const row = el('div', '', { class: 'lb-a01' });
      s.items.forEach((item, i) => {
        const thumb = el('button', '', {
          type: 'button',
          'data-index': String(i),
          'aria-label': item.title!,
        });
        const image = el('img', '', { src: item.src!, alt: '', width: '96' });
        thumb.append(image);
        row.append(thumb);
      });
      stage.append(row);
    },
    code: "const row = el('div', '', { class: 'lb-a01' });\ns.items.forEach((item, i) => { const thumb = el('button', '', { type: 'button', 'data-index': String(i), 'aria-label': item.title! }); const image = el('img', '', { src: item.src!, alt: '', width: '96' }); thumb.append(image); row.append(thumb); });\nstage.append(row);",
  },
);
