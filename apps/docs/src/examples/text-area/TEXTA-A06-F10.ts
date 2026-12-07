import {
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F10',
    title: 'Bio and profile text',
    description:
      'Provides a length-limited bio input with a live profile card preview and automatic link, mention, and hashtag detection.',
    expectedBehavior:
      'Typing updates the live bio preview, turns URLs into safe external links, and enforces the configurable character limit.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'bio'],
        ['label', 'Profile bio'],
        ['max-length', '160'],
        ['value', 'Building accessible UI at @warlockcode #a11y https://warlockcode.com'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'bio'],
      ['label', 'Profile bio'],
      ['max-length', '160'],
    ]),
);
