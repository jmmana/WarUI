import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F11',
    title: 'Syntax highlighting overlay',
    description:
      'Highlights keywords, mentions, tags, strings, and numbers using data-driven rules in an aligned overlay with non-color underline/pill cues.',
    expectedBehavior:
      'Typing matching keywords or mentions highlights them in real time while keeping the caret aligned.',
    controls: [
      choice('preset', 'Highlight preset', 'query', [
        'query',
        'mentions',
        'markdown',
      ]),
    ],
    render(target, { preset }) {
      const doc = target.ownerDocument;
      const sampleByPreset: Record<string, string> = {
        query:
          "SELECT id, owner FROM tasks WHERE status = 'open' AND priority > 2 -- @ada",
        mentions: 'Looping in @ada and @alan for #accessibility #release review.',
        markdown:
          'Check `war-text-area` with @ada on #ui-kit https://ui.warlockcode.com',
      };
      const el = textArea(doc, '', [
        ['label', 'Query / expression'],
        ['highlight', String(preset)],
        ['rows', '3'],
        ['value', sampleByPreset[String(preset)] ?? sampleByPreset.query!],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Query / expression'],
      ['highlight', 'query'],
      ['rows', '3'],
    ]),
);
