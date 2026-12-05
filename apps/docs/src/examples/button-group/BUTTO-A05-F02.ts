import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Bold', [['value', 'bold']]],
  ['Italic', [['value', 'italic']]],
  ['Underline', [['value', 'underline']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F02',
    title: 'Keyboard map',
    description:
      'Every interaction has a documented keyboard shortcut without conflicting with browser shortcuts.',
    expectedBehavior:
      'Using Arrow keys, Home, End, or Escape logs each handled key action alongside the key map.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const orientation = String(values.orientation ?? 'horizontal');
      const group = richGroup(doc, buttons, [
        ['label', 'Text formatting'],
        ['mode', 'multiple'],
        ['orientation', orientation],
      ]);
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.style.marginBlockStart = '0.5rem';
      log.textContent = 'Key log: focus a button and press Arrow, Home, End, or Escape';
      const panel = doc.createElement('pre');
      panel.style.marginBlockStart = '0.5rem';
      panel.style.fontSize = '0.85em';

      const entries: string[] = [];
      group.addEventListener('war-button-group-key', (event) => {
        const detail = (event as CustomEvent<{ key: string; action: string }>).detail;
        entries.unshift(`${detail.key} -> ${detail.action}`);
        log.textContent = `Key log: ${entries.slice(0, 4).join(' | ')}`;
      });

      void (group as unknown as { updateComplete: Promise<unknown> }).updateComplete.then(
        () => {
          const map = (
            group as unknown as {
              keymap?: readonly { keys: readonly string[]; description: string }[];
            }
          ).keymap;
          panel.textContent = (map ?? [])
            .map((b) => `${b.keys.join(' / ')}: ${b.description}`)
            .join('\n');
        },
      );
      target.append(group, log, panel);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Text formatting'],
      ['mode', 'multiple'],
      ['orientation', 'horizontal'],
    ]),
);
