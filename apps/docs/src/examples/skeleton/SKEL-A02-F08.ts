import {
  check,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F08',
    title: 'Inline skeleton',
    description: 'inline places a short placeholder inside a sentence.',
    expectedBehavior:
      'inline flows with the text; without it the skeleton is a block.',
    controls: [check('inline', 'inline', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['inline', Boolean(values.inline)],
        ['width', '80px'],
        ['height', '1em'],
      ]);
      const p = doc.createElement('p');
      p.append('Status: ', el);
      target.append(p);
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['inline', true],
      ['width', '80px'],
      ['height', '1em'],
    ]),
);
