import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A02-F03',
  'Different sizes and aspect ratios',
  'Images of different shapes fill the same frame by cover, contain or fill.',
  {
    setup: ({ s, button }) => {
      s.afterSrc =
        'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2250%22 height=%2290%22%3E%3Crect width=%2250%22 height=%2290%22 fill=%22orange%22/%3E%3C/svg%3E';
      button('cover', () => {
        s.fit = 'cover';
      });
      button('contain', () => {
        s.fit = 'contain';
      });
      button('fill', () => {
        s.fit = 'fill';
      });
      button('1/1', () => {
        s.ratio = '1/1';
      });
      button('16/9', () => {
        s.ratio = '16/9';
      });
      button('none', () => {
        s.ratio = '';
      });
    },
    code: "s.afterSrc = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2250%22 height=%2290%22%3E%3Crect width=%2250%22 height=%2290%22 fill=%22orange%22/%3E%3C/svg%3E';\nbutton('cover', () => { s.fit = 'cover'; });\nbutton('contain', () => { s.fit = 'contain'; });\nbutton('fill', () => { s.fit = 'fill'; });\nbutton('1/1', () => { s.ratio = '1/1'; });\nbutton('16/9', () => { s.ratio = '16/9'; });\nbutton('none', () => { s.ratio = ''; });",
  },
);
