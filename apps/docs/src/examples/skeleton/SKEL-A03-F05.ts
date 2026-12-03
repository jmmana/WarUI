import {
  action,
  check,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F05',
    title: 'Dynamic content updates',
    description:
      'Slotted content that changes while loaded renders immediately.',
    expectedBehavior:
      '"Update Item Text" changes the content at once and no placeholder appears.',
    controls: [check('loading', 'Loading', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const text = doc.createElement('p');
      let count = 0;
      text.textContent = 'Item 0';
      const el = skeleton(doc, [], text);
      el.loading = values.loading === true;
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Update Item Text', () => {
            text.textContent = `Item ${++count}`;
          }),
          action(doc, 'Toggle Loading', () => {
            el.loading = !el.loading;
          }),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', false]]),
);
