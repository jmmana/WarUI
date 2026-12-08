import {
  actions,
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A03-F12',
    title: 'Read aloud and dictation',
    description:
      'Offers browser-native voice dictation and speech synthesis read-aloud with clear state/error reporting, hiding unsupported controls automatically.',
    expectedBehavior:
      'Controls appear only when browser speech APIs exist; clicking Read aloud speaks the text and Dictate appends recognized speech.',
    controls: [
      check('dictation', 'Enable dictation', true),
      check('readAloud', 'Enable read aloud', true),
    ],
    render(target, { dictation, readAloud }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Voice note'],
        ['value', 'Meeting summary ready for review.'],
      ];
      if (dictation) attrs.push(['dictation', true]);
      if (readAloud) attrs.push(['read-aloud', true]);
      const el = textArea(doc, '', attrs) as HTMLElement & {
        speak: () => boolean;
        stopSpeaking: () => void;
      };
      const status = readout(
        doc,
        'Browser speech controls appear in the toolbar when supported.',
      );
      el.addEventListener('war-text-area-speak', (e) => {
        status.textContent = `Read aloud state: ${(e as CustomEvent<{ state: string }>).detail.state}`;
      });
      el.addEventListener('war-text-area-dictation', (e) => {
        const d = (e as CustomEvent<{ state: string; error?: string }>).detail;
        status.textContent = d.error
          ? `Dictation error: ${d.error}`
          : `Dictation state: ${d.state}`;
      });
      const bar = actions(doc, [
        { label: 'Speak text', onClick: () => el.speak() },
        { label: 'Stop speaking', onClick: () => el.stopSpeaking() },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Voice note'],
      ['dictation', true],
      ['read-aloud', true],
    ]),
);
