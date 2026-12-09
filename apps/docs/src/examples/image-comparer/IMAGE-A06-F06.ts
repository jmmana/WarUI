import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F06',
  'Sharing and deep links',
  'A link can carry the position.',
  {
    setup: ({ s, log, button }) => {
      const url = new URL(location.href);
      const wanted = Number(url.searchParams.get('compare'));
      if (wanted) s.setPosition(wanted);
      button('Make a link', () => {
        url.searchParams.set('compare', String(s.position));
        log(url.toString().slice(-80));
      });
    },
    code: "const url = new URL(location.href);\nconst wanted = Number(url.searchParams.get('compare'));\nif (wanted) s.setPosition(wanted);\nbutton('Make a link', () => { url.searchParams.set('compare', String(s.position)); log(url.toString().slice(-80)); });",
  },
);
