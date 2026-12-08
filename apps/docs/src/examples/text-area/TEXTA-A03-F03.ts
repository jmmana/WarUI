import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A03-F03',
    title: 'Emoji and symbol picker',
    description:
      'Provides a local emoji and symbol picker with search, skin tone selection, recent items, and :shortcode: inline replacement.',
    expectedBehavior:
      'Click the emoji button to browse or search, or type :rocket: or :thumbsup: to convert shortcodes inline.',
    controls: [
      choice('skinTone', 'Skin tone', '0', ['0', '1', '2', '3', '4', '5']),
    ],
    render(target, { skinTone }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Release note'],
        ['emoji-picker', true],
        ['emoji-skin-tone', String(skinTone)],
        ['value', 'Shipped v2.4 '],
        ['hint', 'Try typing :rocket: or open the emoji picker above.'],
      ]) as HTMLElement & { getRecentEmojis: () => readonly string[] };
      const status = readout(doc, 'Recents: none yet');
      el.addEventListener('war-text-area-emoji-select', (e) => {
        const detail = (e as CustomEvent<{ emoji: string; name: string }>).detail;
        status.textContent = `Inserted ${detail.emoji} (${detail.name}) · Recents: ${el.getRecentEmojis().join(' ')}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Release note'],
      ['emoji-picker', true],
      ['emoji-skin-tone', '0'],
    ]),
);
