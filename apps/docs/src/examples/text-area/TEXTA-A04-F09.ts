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
    featureId: 'TEXTA-A04-F09',
    title: 'Expand to fullscreen editor',
    description:
      'Opens the field inside an accessible modal dialog focus mode sharing the exact same value, undo history, and validation state, and restores focus on close.',
    expectedBehavior:
      'Clicking expand opens the modal editor; editing updates the shared value, and pressing Escape or Exit fullscreen restores focus.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Long-form article'],
        ['fullscreen', true],
        ['rows', '4'],
        ['value', 'Write a draft here, then expand to fullscreen for focused editing.'],
      ]) as HTMLElement & {
        openFullscreen: () => void;
      };
      const status = readout(doc, 'Fullscreen mode: closed');
      el.addEventListener('war-text-area-fullscreen', (e) => {
        const open = (e as CustomEvent<{ open: boolean }>).detail.open;
        status.textContent = `Fullscreen mode: ${open ? 'open' : 'closed'}`;
      });
      const bar = actions(doc, [
        { label: 'Expand editor', onClick: () => el.openFullscreen() },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Long-form article'],
      ['fullscreen', true],
      ['rows', '4'],
    ]),
);
