import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F06',
    title: 'Initial value and reset',
    description:
      'Initializes from default-value and restores it on reset(), raising one change event and announcing the reset.',
    expectedBehavior:
      'Editing the text marks it dirty; clicking Reset restores the template value and fires one change event.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Reply template'],
        ['default-value', 'Thank you for reaching out. We will reply shortly.'],
      ]) as HTMLElement & { reset(): void };
      const status = readout(doc, 'Status: initial');

      el.addEventListener('war-text-area-input', () => {
        status.textContent = 'Status: modified';
      });
      el.addEventListener('war-text-area-reset', (event) => {
        const detail = (event as CustomEvent).detail;
        status.textContent = `Reset restored "${detail.value}"`;
      });

      target.append(
        stack(
          doc,
          el,
          actions(doc, [{ label: 'Reset', onClick: () => el.reset() }]),
          status,
        ),
      );
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Reply template'],
      ['default-value', 'Thank you for reaching out. We will reply shortly.'],
    ]),
);
