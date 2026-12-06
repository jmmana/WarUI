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
    featureId: 'TEXTA-A09-F01',
    title: 'Right-to-left mirroring',
    description:
      'Mirrors layout, floating label alignment, resize handle, toolbar arrow-key navigation, and text direction for `ltr`, `rtl`, and `auto` modes.',
    expectedBehavior:
      'Switching direction mirrors the entire WarTextArea layout, counter, and keyboard navigation.',
    controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
    render(target, { dir }) {
      const doc = target.ownerDocument;
      const value =
        dir === 'ltr'
          ? 'Welcome to WarUI text editor'
          : 'مرحباً بكم في محرر WarUI 2026';
      const el = textArea(doc, '', [
        ['label', dir === 'ltr' ? 'Notes' : 'الملاحظات'],
        ['dir', String(dir)],
        ['value', value],
        ['show-count', true],
        ['history-controls', true],
        ['clearable', true],
      ]) as HTMLElement & { resolvedDirection?: string };
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `dir=${String(dir)} (resolvedDirection=${el.resolvedDirection ?? ''})`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'الملاحظات'],
      ['dir', 'rtl'],
      ['show-count', true],
      ['history-controls', true],
    ]),
);
