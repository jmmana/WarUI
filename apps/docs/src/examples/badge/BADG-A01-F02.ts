import {
  badge,
  badgeExample,
  badgeSource,
  check,
  host,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F02',
    title: 'Dot indicator',
    description:
      'A small dot with no number signals that something is new. It can pulse.',
    expectedBehavior:
      'Turning the dot on shows a small marker; turning it off hides the badge. The pulse stops under reduced motion.',
    controls: [check('dot', 'Dot', true), check('pulse', 'Pulse', true)],
    render(target, { dot, pulse }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [['label', 'New activity']];
      if (dot) attributes.push(['dot', true]);
      if (pulse) attributes.push(['pulse', true]);
      target.append(host(doc, badge(doc, '', attributes)));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['dot', true],
      ['pulse', true],
    ]),
);
