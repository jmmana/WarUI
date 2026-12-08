import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F11',
    title: 'Inline edit text',
    description:
      'Displays text as plain clickable content and switches into an editable field on click or Enter/Space, with validation, Save, Cancel, and live announcements.',
    expectedBehavior:
      'Activating the text opens the editor; Save validates and commits, while Cancel or Escape restores the previous value.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'inline'],
        ['label', 'Project headline'],
        ['value', 'Q4 Design System Launch'],
        ['required', true],
      ]);
      const status = readout(doc, 'Click the headline or press Enter to edit inline.');
      el.addEventListener('war-text-area-inline-save', (e) => {
        const d = (e as CustomEvent<{ value: string }>).detail;
        status.textContent = `Saved: "${d.value}"`;
      });
      el.addEventListener('war-text-area-inline-cancel', (e) => {
        const d = (e as CustomEvent<{ value: string }>).detail;
        status.textContent = `Canceled; restored "${d.value}"`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'inline'],
      ['label', 'Project headline'],
      ['value', 'Q4 Design System Launch'],
      ['required', true],
    ]),
);
