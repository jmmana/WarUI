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
    featureId: 'TEXTA-A07-F05',
    title: 'Data as text alternative',
    description:
      'Provides a readable text alternative for the text and its limits via `describe()`, configurable as hidden, assistive-only, or visible.',
    expectedBehavior:
      'Switching visibility reveals or hides the linked text alternative matching the live editor state.',
    controls: [
      choice('textAlternative', 'Visibility', 'visible', [
        'hidden',
        'assistive',
        'visible',
      ]),
    ],
    render(target, { textAlternative }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Accessible summary body', [
        ['label', 'Incident summary'],
        ['text-alternative', String(textAlternative)],
        ['max-length', 250],
        ['max-lines', 6],
      ]) as HTMLElement & { describe?: () => string };
      const readoutEl = readout(doc);
      const sync = () => {
        readoutEl.textContent = `describe(): ${el.describe?.() ?? ''}`;
      };
      el.addEventListener('war-text-area-input', sync);
      queueMicrotask(sync);
      target.append(stack(doc, el, readoutEl));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Accessible summary body', [
      ['label', 'Incident summary'],
      ['text-alternative', 'visible'],
      ['max-length', 250],
      ['max-lines', 6],
    ]),
);
