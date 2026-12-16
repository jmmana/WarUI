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
    featureId: 'TEXTA-A07-F12',
    title: 'Descriptions of change over time',
    description:
      'Summarises what changed since the last snapshot in words (which line changed and by how much) on demand via `describeChanges()`.',
    expectedBehavior:
      'Editing text and requesting a summary displays and politely announces which lines changed since the last check.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Line 1: Draft', [
        ['label', 'Draft changelog'],
      ]) as HTMLElement & {
        value: string;
        describeChanges?: () => Promise<string>;
      };
      const summary = readout(doc, 'Click "Describe changes" after editing text.');
      const bar = actions(doc, [
        {
          label: 'Simulate update',
          onClick: () => {
            el.value = `${el.value}\nLine 2: Added note`;
          },
        },
        {
          label: 'Describe changes',
          onClick: async () => {
            summary.textContent = (await el.describeChanges?.()) ?? '';
          },
        },
      ]);
      target.append(stack(doc, el, bar, summary));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Line 1: Draft', [['label', 'Draft changelog']]),
);
