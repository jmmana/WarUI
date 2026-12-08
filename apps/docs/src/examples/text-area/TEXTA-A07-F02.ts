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
    featureId: 'TEXTA-A07-F02',
    title: 'Keyboard map',
    description:
      'Publishes every active keyboard binding in `keymap` without hijacking browser shortcuts unless enabled, and respects IME composition.',
    expectedBehavior:
      'Each key press logs its matched action and the key map panel lists every active shortcut.',
    controls: [
      choice('tabBehavior', 'Tab key', 'focus', ['focus', 'indent']),
    ],
    render(target, { tabBehavior }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Try Ctrl/Cmd+B, Ctrl/Cmd+F, or Tab', [
        ['label', 'Keyboard editor'],
        ['shortcuts', true],
        ['find-enabled', true],
        ['tab-behavior', String(tabBehavior)],
      ]) as HTMLElement & {
        keymap?: readonly { keys: readonly string[]; action: string }[];
      };
      const log = readout(doc, 'Press any key inside the editor to log its action.');
      const panel = readout(doc);
      el.addEventListener('war-text-area-keydown', (e) => {
        const d = (e as CustomEvent<{ key: string; action: string | null }>).detail;
        log.textContent = `Key: ${d.key} -> Action: ${d.action ?? 'native'}`;
      });
      queueMicrotask(() => {
        const list = (el.keymap ?? [])
          .map((item) => `${item.keys.join('/')} (${item.action})`)
          .join(' · ');
        panel.textContent = `Keymap: ${list}`;
      });
      target.append(stack(doc, el, log, panel));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Try Ctrl/Cmd+B, Ctrl/Cmd+F, or Tab', [
      ['label', 'Keyboard editor'],
      ['shortcuts', true],
      ['find-enabled', true],
    ]),
);
