import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F06',
    title: 'Focus handling after scroll',
    description: 'Keyboard users land on a chosen element after the scroll.',
    expectedBehavior:
      'Activate the button with Enter or Space: focus moves to the heading at the top of the panel.',
    controls: [check('named', 'Focus the heading', true)],
    render(target, { named }) {
      const { root, panel, button } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
      ]);
      const heading = target.ownerDocument.createElement('h3');
      heading.id = 'war-back-to-top-demo-focus';
      heading.textContent = 'Start of the content';
      panel.prepend(heading);
      if (named === true)
        button.setAttribute('focus-target', '#war-back-to-top-demo-focus');
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['focus-target', '#main-heading'],
    ]),
);
