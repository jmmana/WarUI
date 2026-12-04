import { ratingButtons, ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F11',
  'Adoption into a secondary document',
  'Adopted rating renders and selects values cleanly within the target ownerDocument.',
  [],
  [['default-value', '2']],
  {
    configure: () => [['default-value', '2']],
    wire: (element, out) => {
      const rating = element as HTMLElement & { setValue(value: number): void };
      const secondary =
        element.ownerDocument.implementation.createHTMLDocument('frame');
      const original = element.parentElement;
      const show = () =>
        out(
          element.ownerDocument === secondary
            ? 'ownerDocument: secondary'
            : 'ownerDocument: main',
        );
      ratingButtons(element, [
        [
          'Adopt into Secondary Frame',
          () => {
            secondary.adoptNode(element);
            secondary.body.append(element);
            show();
          },
        ],
        [
          'Return to Main Document',
          () => {
            original?.prepend(element);
            show();
          },
        ],
        ['Select 4', () => rating.setValue(4)],
      ]);
      show();
    },
  },
);
