import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F01',
    title: 'Value and input events',
    description:
      'Holds typed text as its value, firing war-text-area-input on every edit and war-text-area-change on commit. Programmatic changes are marked.',
    expectedBehavior:
      'Typing updates the live input readout immediately; blurring commits and updates the change readout.',
    controls: [
      {
        name: 'initial',
        label: 'Initial text',
        type: 'text',
        default: 'We loved the onboarding flow.',
      },
    ],
    render(target, { initial }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Feedback'],
        ['value', String(initial)],
      ]);
      const inputOut = readout(doc, `Input: "${String(initial)}"`);
      const changeOut = readout(doc, 'Change: none yet');

      el.addEventListener('war-text-area-input', (event) => {
        const detail = (event as CustomEvent).detail;
        inputOut.textContent = `Input: "${detail.value}" (programmatic: ${detail.programmatic})`;
      });
      el.addEventListener('war-text-area-change', (event) => {
        const detail = (event as CustomEvent).detail;
        changeOut.textContent = `Change: "${detail.value}" (programmatic: ${detail.programmatic})`;
      });

      target.append(stack(doc, el, inputOut, changeOut));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Feedback'],
      ['value', 'We loved the onboarding flow.'],
    ]),
);
