import {
  buttonGroupExample,
  check,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Inbox', [['value', 'inbox'], ['badge', '2']]],
  ['Alerts', [['value', 'alerts'], ['badge', '1']]],
  ['Drafts', [['value', 'drafts']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'Summarises additions, removals, selection changes, and badge deltas on demand via describeChanges().',
    expectedBehavior:
      'Clicking Update counts then Summarize changes displays and announces a concise delta summary.',
    controls: [check('announce', 'Announce summary', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Mailbox folders'],
        ['mode', 'multiple'],
        ['values', 'inbox'],
      ]);
      const updateBtn = doc.createElement('button');
      updateBtn.type = 'button';
      updateBtn.textContent = 'Update counts';
      updateBtn.style.marginBlockStart = '0.5rem';
      updateBtn.style.marginInlineEnd = '0.5rem';
      updateBtn.addEventListener('click', () => {
        const first = group.querySelector('war-button[value="inbox"]');
        if (first) {
          const next = Number(first.getAttribute('badge') ?? '0') + 3;
          first.setAttribute('badge', String(next));
        }
      });

      const summaryBtn = doc.createElement('button');
      summaryBtn.type = 'button';
      summaryBtn.textContent = 'Summarize changes';
      summaryBtn.style.marginBlockStart = '0.5rem';

      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      out.textContent = 'Summary: No changes yet';

      summaryBtn.addEventListener('click', () => {
        const g = group as unknown as {
          describeChanges: (announce?: boolean) => string;
        };
        out.textContent = `Summary: ${g.describeChanges(values.announce !== false)}`;
      });

      target.append(group, updateBtn, summaryBtn, out);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Mailbox folders'],
      ['mode', 'multiple'],
      ['values', 'inbox'],
    ]),
);
