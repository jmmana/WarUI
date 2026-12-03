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
    featureId: 'SKEL-A03-F02',
    title: 'Keep mounted',
    description:
      'keepMounted keeps wrapped content in the page, inert and invisible, while it reloads.',
    expectedBehavior:
      'Typed text survives "Simulate Refresh" only when keepMounted is on.',
    controls: [check('keepMounted', 'keepMounted', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const input = doc.createElement('input');
      input.placeholder = 'Type a draft';
      input.setAttribute('aria-label', 'Draft');
      const el = skeleton(doc, [], input);
      el.keepMounted = values.keepMounted === true;
      el.loading = false;
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Simulate Refresh', () => {
            el.loading = true;
            setTimeout(() => (el.loading = false), 800);
          }),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['keep-mounted', true]]),
);
