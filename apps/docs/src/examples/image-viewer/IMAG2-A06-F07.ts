import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F07',
  'Image sources and adapters',
  'adapter turns your records into images.',
  {
    setup: ({ s, button }) => {
      s.adapter = ((rows: { url: string; title: string }[]) =>
        rows.map((row) =>
          'url' in row
            ? { src: row.url, alt: row.title, caption: row.title }
            : row,
        )) as never;
      const source = s.items[2]!.src;
      button('Load records', () => {
        s.items = [{ url: source, title: 'From the API' }] as never;
      });
    },
    code: "s.adapter = ((rows: { url: string; title: string }[]) => rows.map((row) => ('url' in row ? { src: row.url, alt: row.title, caption: row.title } : row))) as never;\nconst source = s.items[2]!.src;\nbutton('Load records', () => { s.items = [{ url: source, title: 'From the API' }] as never; });",
  },
);
