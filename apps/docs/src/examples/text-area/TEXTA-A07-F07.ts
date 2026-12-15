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
    featureId: 'TEXTA-A07-F07',
    title: 'Pointer-free alternatives',
    description:
      'Provides a keyboard or labelled button alternative for every pointer-only action (drag resize, file drop, hover tooltip) with spoken steps.',
    expectedBehavior:
      'Even with pointer drag/hover disabled, resizing, uploading files, and opening tooltips work by keyboard and buttons.',
    controls: [check('pointerDisabled', 'Pointer disabled', true)],
    render(target, { pointerDisabled }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Operate everything without a mouse', [
        ['label', 'Pointer-free editor'],
        ['resize', 'both'],
        ['drop-text', true],
        ['tooltip', 'Press F1 or Alt+H to toggle details'],
        ['pointer-disabled', Boolean(pointerDisabled)],
      ]) as HTMLElement & {
        getKeyboardAlternatives?: () => Promise<readonly { label: string }[]>;
      };
      const status = readout(doc);
      queueMicrotask(async () => {
        const list = ((await el.getKeyboardAlternatives?.()) ?? [])
          .map((alt) => alt.label)
          .join(' | ');
        status.textContent = `Alternatives: ${list}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Operate everything without a mouse', [
      ['label', 'Pointer-free editor'],
      ['resize', 'both'],
      ['drop-text', true],
      ['tooltip', 'Press F1 or Alt+H to toggle details'],
      ['pointer-disabled', true],
    ]),
);
