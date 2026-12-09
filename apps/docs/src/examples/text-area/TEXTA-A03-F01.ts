import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A03-F01',
    title: 'Undo, redo and history',
    description:
      'Keeps a bounded edit history with grouped typing, keyboard shortcuts (Ctrl/Cmd+Z, Ctrl+Y), toolbar buttons, and configurable programmatic rules.',
    expectedBehavior:
      'Typing groups words sensibly; clicking Undo or pressing Ctrl/Cmd+Z reverts changes and announces the action.',
    controls: [
      choice('historyLimit', 'History limit', '50', ['5', '50', '100']),
      choice('historyProgrammatic', 'Programmatic rule', 'record', [
        'record',
        'preserve',
        'reset',
      ]),
    ],
    render(target, { historyLimit, historyProgrammatic }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Draft notes'],
        ['history-controls', true],
        ['history-limit', String(historyLimit)],
        ['history-programmatic', String(historyProgrammatic)],
        ['value', 'Initial draft sentence.'],
      ]) as HTMLElement & {
        undo: () => boolean;
        redo: () => boolean;
        setValue: (v: string) => void;
        canUndo: boolean;
        canRedo: boolean;
      };
      const status = readout(doc, 'Edit text or use Undo / Redo.');
      const refresh = () => {
        status.textContent = `canUndo: ${el.canUndo} · canRedo: ${el.canRedo}`;
      };
      el.addEventListener('war-text-area-input', refresh);
      el.addEventListener('war-text-area-history', refresh);

      const bar = actions(doc, [
        {
          label: 'Undo',
          onClick: () => {
            el.undo();
            refresh();
          },
        },
        {
          label: 'Redo',
          onClick: () => {
            el.redo();
            refresh();
          },
        },
        {
          label: 'Programmatic update',
          onClick: () => {
            el.setValue('Updated from script');
            refresh();
          },
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Draft notes'],
      ['history-controls', true],
      ['history-limit', '50'],
      ['history-programmatic', 'record'],
    ]),
);
