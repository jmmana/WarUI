import {
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F12',
    title: 'Warnings and soft checks',
    description:
      'Shows non-blocking advisory warnings with suggestions—such as all-capitals detection—distinct from blocking errors.',
    expectedBehavior:
      'All-caps text displays a polite warning with a suggestion while keeping the field valid.',
    controls: [
      {
        name: 'text',
        label: 'Message text',
        type: 'text',
        default: 'PLEASE READ THIS URGENT NOTE',
      },
    ],
    render(target, { text }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Announcement'],
        ['value', String(text)],
      ]) as HTMLElement & {
        warnRules: unknown[];
      };

      el.warnRules = [
        {
          id: 'all-caps',
          validate: (val: string) =>
            !(val.length >= 4 && /\p{Lu}/u.test(val) && !/\p{Ll}/u.test(val)),
          message: 'Message is in all capitals.',
          suggestion: 'Use sentence case for readability.',
        },
        {
          id: 'very-short',
          validate: (val: string) =>
            val.trim().length === 0 || val.trim().length >= 12,
          message: 'Message is very short.',
          suggestion: 'Add a bit more context for readers.',
        },
      ];

      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Announcement'],
      ['warn', 'Consider using sentence case for readability.'],
    ]),
);
