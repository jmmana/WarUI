import type { WarTextArea } from '@warlockcode/warui';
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
    featureId: 'TEXTA-A11-F02',
    title: 'Large data sets',
    description:
      'Handles very large text payloads using windowing, head-tail sampling, stride sampling, or aggregate summary while keeping interaction smooth and reporting hidden data.',
    expectedBehavior:
      'Increasing dataset size above `maxPoints` switches auxiliary rendering to the chosen reduction method and shows an accessible summary.',
    controls: [
      choice('size', 'Dataset size', '5000', ['500', '5000', '25000']),
      choice('method', 'Method', 'windowing', [
        'windowing',
        'head-tail',
        'stride',
        'summary',
      ]),
    ],
    render(target, { size, method }) {
      const doc = target.ownerDocument;
      const charsTarget = Number(size) || 5000;
      const line = 'Log entry sample payload with metrics.\n';
      const payload = line.repeat(Math.max(1, Math.ceil(charsTarget / line.length))).slice(0, charsTarget);

      const useWindowing = method === 'windowing';
      const el = textArea(doc, '', [
        ['label', 'Large dataset viewer'],
        ['max-points', '600'],
        ['sampling', useWindowing ? 'none' : String(method)],
        ...(useWindowing ? [['windowing', true] as const] : []),
        ['line-numbers', true],
        ['value', payload],
      ]) as WarTextArea;

      const summaryLine = readout(doc);
      void el.updateComplete.then(() => {
        const s = el.getLargeDataSummary();
        summaryLine.textContent = `method=${s.method} | shown=${s.shownChars}/${s.totalChars} chars | hidden=${s.hiddenChars} | rule="${s.accuracyRule}"`;
      });

      target.append(stack(doc, el, summaryLine));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Large dataset viewer'],
      ['max-points', '600'],
      ['windowing', true],
      ['line-numbers', true],
    ]),
);
