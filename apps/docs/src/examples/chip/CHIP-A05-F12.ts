import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  readout,
  row,
} from '../../lib/chip-example.js';

interface ChangeChip extends HTMLElement {
  count?: number;
  status?: string;
  selected: boolean;
  invalid: boolean;
  describeChanges(options?: { announce?: boolean }): string;
  changeSummary: string;
  updateComplete?: Promise<unknown>;
}

export default chipExample(
  {
    featureId: 'CHIP-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'describeChanges() compares the current chip state against the previous snapshot and returns a concise summary (at most 3 changes before summarising the rest), storing it in changeSummary and announcing it politely.',
    expectedBehavior:
      'Applying an update and requesting the summary displays what changed and emits a polite announcement.',
    controls: [
      choice('update', 'Update to apply', 'count-up', [
        'count-up',
        'status-warning',
        'multi-change',
        'no-change',
      ]),
    ],
    render(target, { update }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Inbox'],
        ['variant', 'filter'],
        ['count', '3'],
        ['announce-level', 'brief'],
      ]) as ChangeChip;

      const summaryOut = readout(doc, 'Summary: not requested yet.');
      const log = logOf(doc);

      el.addEventListener('war-announce', (event) => {
        const { message } = (event as CustomEvent<{ message: string }>).detail;
        log.add(`Spoken: ${message}`);
      });

      const applyBtn = doc.createElement('button');
      applyBtn.type = 'button';
      applyBtn.textContent = 'Apply update & describe';
      applyBtn.addEventListener('click', async () => {
        if (update === 'count-up') {
          el.count = (el.count ?? 0) + 2;
        } else if (update === 'status-warning') {
          el.status = el.status === 'warning' ? 'active' : 'warning';
        } else if (update === 'multi-change') {
          el.count = (el.count ?? 0) + 5;
          el.status = 'error';
          el.selected = !el.selected;
          el.invalid = !el.invalid;
        }
        await el.updateComplete;
        const text = el.describeChanges();
        summaryOut.textContent = `Summary: ${text}`;
      });

      target.append(row(doc, el, applyBtn), summaryOut, log.element);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Inbox'],
      ['variant', 'filter'],
      ['count', '3'],
      ['announce-level', 'brief'],
    ]),
);
