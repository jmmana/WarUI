import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A03-F05',
  'Signature quality hints',
  'quality() points out a tiny, simple or faint signature, locally.',
  {
    setup: ({ s, log, button }) => {
      button('Check quality', () => log(s.quality().join(' ') || 'Looks fine'));
      button('Tiny', () => {
        s.clear();
        s.addStroke(
          [
            [10, 10],
            [30, 12],
          ],
          { width: 1 },
        );
      });
      button('Good', () => {
        s.clear();
        s.addStroke(
          Array.from({ length: 20 }, (_, i) => [
            40 + i * 20,
            100 + (i % 2) * 40,
          ]),
        );
      });
    },
    code: "button('Check quality', () => log(s.quality().join(' ') || 'Looks fine'));\nbutton('Tiny', () => { s.clear(); s.addStroke([[10, 10], [30, 12]], { width: 1 }); });\nbutton('Good', () => { s.clear(); s.addStroke(Array.from({ length: 20 }, (_, i) => [40 + i * 20, 100 + (i % 2) * 40])); });",
  },
);
