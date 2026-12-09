import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F09',
  'Rotation and flip of both images',
  'Rotate and flip apply to both images.',
  {
    setup: ({ s, button }) => {
      button('Rotate 90', () =>
        s.setView({ rotation: s.getView().rotation + 90 }),
      );
      button('Flip', () => s.setView({ flip: !s.getView().flip }));
      button('Reset', () => s.reset());
    },
    code: "button('Rotate 90', () => s.setView({ rotation: s.getView().rotation + 90 }));\nbutton('Flip', () => s.setView({ flip: !s.getView().flip }));\nbutton('Reset', () => s.reset());",
  },
);
