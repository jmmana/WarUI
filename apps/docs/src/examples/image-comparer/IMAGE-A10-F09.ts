import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F09',
  'Data adapters',
  'A small adapter function turns your record into a pair.',
  {
    setup: ({ s, log, button }) => {
      s.adapter = ((row: { old: string; fresh: string }) => [
        { before: row.old, after: row.fresh },
      ]) as never;
      button('Load your record', () => {
        const row = { old: s.afterSrc, fresh: s.beforeSrc };
        const [pair] = (
          s.adapter as unknown as (
            r: typeof row,
          ) => { before: string; after: string }[]
        )(row);
        s.pairs = [pair!];
        log('loaded from your shape');
      });
    },
    code: "s.adapter = ((row: { old: string; fresh: string }) => [{ before: row.old, after: row.fresh }]) as never;\nbutton('Load your record', () => { const row = { old: s.afterSrc, fresh: s.beforeSrc }; const [pair] = (s.adapter as unknown as (r: typeof row) => { before: string; after: string }[])(row); s.pairs = [pair!]; log('loaded from your shape'); });",
  },
);
