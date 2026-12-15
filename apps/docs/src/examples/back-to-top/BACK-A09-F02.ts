import type { WarBackToTop } from '@warlockcode/warui';
import {
  backToTop,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F02',
    title: 'Large data sets',
    description:
      'Handles very large badge counts and section lists via max-points and sampling (cap, compact, round or window), keeping interaction smooth and reporting what is summarised.',
    expectedBehavior:
      'Adjust data size and method; the button stays responsive and reports summarised counts as text.',
    controls: [
      {
        name: 'size',
        label: 'Data size',
        type: 'number',
        default: 1500000,
        min: 0,
        max: 5000000,
      },
      choice('method', 'Method', 'compact', ['cap', 'compact', 'round', 'window']),
    ],
    async render(target, { size, method }) {
      const doc = target.ownerDocument;
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
        ['max-points', '999'],
        ['sampling', String(method)],
        ['badge', String(size)],
        ['fixed-locale', 'en-US'],
      ]) as WarBackToTop;
      const summary = doc.createElement('p');
      summary.setAttribute('role', 'status');
      target.append(el, summary);
      await el.updateComplete;
      const s = await el.getBadgeSummary();
      summary.textContent = `display: ${s.text} · exact: ${s.exact} · hidden: ${s.hidden} · summarised: ${s.summarised}`;
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['max-points', '999'],
      ['sampling', 'compact'],
      ['badge', '1500000'],
    ]),
);
