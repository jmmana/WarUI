import {
  buttonGroupExample,
  choice,
  groupButton,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Cut', [['value', 'cut']]],
  ['Copy', [['value', 'copy']]],
  ['Paste', [['value', 'paste']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F03',
    title: 'Focus management',
    description:
      'Keeps focus predictable on focus(), button removal, and confirmation prompts, with visible focus rings.',
    expectedBehavior:
      'Clicking Focus group or removing a focused button lands focus on a sensible element.',
    controls: [
      choice('action', 'Focus action', 'focus-group', [
        'focus-group',
        'remove-middle',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Clipboard'],
        ['mode', 'single'],
        ['value', 'copy'],
      ]);
      const tracker = doc.createElement('output');
      tracker.style.display = 'block';
      tracker.style.marginBlockStart = '0.5rem';
      tracker.textContent = 'Focused element: none';

      group.addEventListener('focusin', (event) => {
        const el = event.target as HTMLElement;
        tracker.textContent = `Focused element: ${el.textContent?.trim() || el.tagName}`;
      });

      const trigger = doc.createElement('button');
      trigger.type = 'button';
      trigger.style.marginBlockStart = '0.5rem';
      trigger.textContent =
        values.action === 'remove-middle' ? 'Focus and remove Copy' : 'Focus group';
      trigger.addEventListener('click', () => {
        (group as unknown as { focus: () => void }).focus();
        if (values.action === 'remove-middle') {
          const mid = group.querySelectorAll('war-button')[1];
          mid?.remove();
          if (!group.querySelector('war-button[value="copy"]')) {
            const restored = groupButton(doc, 'Copy', [['value', 'copy']]);
            setTimeout(() => void restored, 0);
          }
        }
      });
      target.append(group, trigger, tracker);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Clipboard'],
      ['mode', 'single'],
      ['value', 'copy'],
    ]),
);
