import {
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A07-F01',
    title: 'Role and accessible name',
    description:
      'Gives the WarTextArea a meaningful multi-line textbox role and accessible name from label, aria-label, or aria-labelledby, plus a linked summary of text and limits.',
    expectedBehavior:
      'The readout displays the live computed accessible name and description as label options and text change.',
    controls: [check('showLabel', 'Label', true)],
    render(target, { showLabel }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Release checklist item', [
        ['label', showLabel ? 'Release summary' : ''],
        ['aria-label', showLabel ? '' : 'Release summary fallback'],
        ['max-length', 200],
        ['show-count', true],
        ['required', true],
      ]) as HTMLElement & {
        accessibleName?: string;
        accessibleDescription?: string;
      };
      const status = readout(doc);
      const refresh = () => {
        status.textContent = `Name: "${el.accessibleName ?? ''}" | Description: "${el.accessibleDescription ?? ''}"`;
      };
      el.addEventListener('war-text-area-input', refresh);
      queueMicrotask(refresh);
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Release checklist item', [
      ['label', 'Release summary'],
      ['max-length', 200],
      ['show-count', true],
      ['required', true],
    ]),
);
