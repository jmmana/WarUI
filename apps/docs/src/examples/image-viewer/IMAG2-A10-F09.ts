import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F09',
  'Data adapters',
  'adapter converts your own data shape.',
  {
    setup: ({ s, button }) => {
      s.adapter = ((rows: { url: string; title: string }[]) =>
        rows.map((row) =>
          'url' in row
            ? { src: row.url, alt: row.title, caption: row.title }
            : row,
        )) as never;
      const source = s.items[1]!.src;
      button('Load your records', () => {
        s.items = [{ url: source, title: 'Record 7' }] as never;
      });
    },
    code: "s.adapter = ((rows: { url: string; title: string }[]) => rows.map((row) => ('url' in row ? { src: row.url, alt: row.title, caption: row.title } : row))) as never;\nconst source = s.items[1]!.src;\nbutton('Load your records', () => { s.items = [{ url: source, title: 'Record 7' }] as never; });",
  },
);
