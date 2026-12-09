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
    featureId: 'BUTTO-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'Announces state changes through a single polite live region, grouping bursts and honouring verbosity.',
    expectedBehavior:
      'Changing selection or triggering a burst logs the coalesced announcement according to verbosity.',
    controls: [
      choice('announceLevel', 'Verbosity', 'normal', [
        'off',
        'minimal',
        'normal',
        'verbose',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const level = String(values.announceLevel ?? 'normal');
      const group = richGroup(doc, buttons, [
        ['label', 'Formatting'],
        ['mode', 'multiple'],
        ['announce-level', level],
      ]);
      const burst = doc.createElement('button');
      burst.type = 'button';
      burst.textContent = 'Trigger burst';
      burst.style.marginBlockStart = '0.5rem';
      burst.addEventListener('click', () => {
        const g = group as unknown as {
          announce: (msg: string, opts?: { level?: string }) => void;
        };
        g.announce('Style updated');
        g.announce('2 items active', { level: 'verbose' });
      });
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.style.marginBlockStart = '0.5rem';
      log.textContent = 'Live announcements: none yet';
      const lines: string[] = [];
      group.addEventListener('war-button-group-announce', (event) => {
        const detail = (event as CustomEvent<{ message: string; level: string }>)
          .detail;
        lines.unshift(`[${detail.level}] ${detail.message}`);
        log.textContent = `Live announcements: ${lines.slice(0, 3).join(' | ')}`;
      });
      target.append(group, burst, log);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Formatting'],
      ['mode', 'multiple'],
      ['announce-level', 'normal'],
    ]),
);
