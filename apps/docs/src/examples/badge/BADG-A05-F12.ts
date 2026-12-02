import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  readout,
  row,
} from '../../lib/badge-example.js';

type Counter = HTMLElement & {
  text: string;
  status: string;
  updateComplete: Promise<boolean>;
  describeChanges(): string;
};

export default badgeExample(
  {
    featureId: 'BADG-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'describeChanges() summarises in words what changed since it was last asked (for example "count up by 5 from 3 to 8"), stores it in changeSummary and speaks it through the polite live region. It is concise (at most three changes), and says so when nothing changed.',
    expectedBehavior:
      'After an update the summary lists the change and is announced; with no update it reports no changes.',
    controls: [choice('update', 'Update', 'count +5', ['none', 'count +5', 'status busy'])],
    async render(target, { update }) {
      const doc = target.ownerDocument;
      const el = badge(doc, '', [
        ['text', '3'],
        ['status', 'online'],
      ]) as Counter;
      const output = readout(doc);
      target.append(row(doc, el), output);
      await el.updateComplete;
      if (update === 'count +5') el.text = '8';
      if (update === 'status busy') el.status = 'busy';
      await el.updateComplete;
      output.textContent = el.describeChanges();
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '3'],
      ['status', 'online'],
    ]),
);
