import {
  check,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F08',
    title: 'Forbidden words and sanitising',
    description:
      'Flags or removes host-configured blocked words ignoring case and accents without false substring hits.',
    expectedBehavior:
      'Blocked terms are highlighted with a count; enabling auto-sanitise strips matched words on input.',
    controls: [
      {
        name: 'text',
        label: 'Comment text',
        type: 'text',
        default: 'Avoid SPÁM and unverified CAFE promo links.',
      },
      check('sanitize', 'Remove blocked words on input', false),
    ],
    render(target, { text, sanitize }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Community comment'],
        ['blocklist', 'spam, café'],
        ['validate-on', 'always'],
        ['value', String(text)],
      ];
      if (sanitize) attrs.push(['sanitize-blocklist', true]);
      target.append(stack(doc, textArea(doc, '', attrs)));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Community comment'],
      ['blocklist', 'spam, café'],
      ['validate-on', 'always'],
    ]),
);
