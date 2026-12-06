import {
  check,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F10',
    title: 'Line numbers and gutters',
    description:
      'Displays a decorative aria-hidden gutter with logical line numbers and optional markers, aligned with line wrapping and synchronized on scroll.',
    expectedBehavior:
      'Toggling line numbers shows or hides the gutter; wrapped lines keep numbers aligned and scrolling syncs both panes.',
    controls: [
      check('lineNumbers', 'Show line numbers', true),
      check('showMarkers', 'Show gutter markers', true),
    ],
    render(target, { lineNumbers, showMarkers }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Server log'],
        ['font-family', 'mono'],
        ['rows', '5'],
        [
          'value',
          '[INFO] Booting worker pool\n[WARN] High latency detected on node-2 while processing a long payload that wraps across lines\n[ERR] Timeout waiting for upstream\n[INFO] Recovered cleanly',
        ],
      ];
      if (lineNumbers) attrs.push(['line-numbers', true]);
      const el = textArea(doc, '', attrs) as HTMLElement & {
        gutterMarkers: unknown;
      };
      el.gutterMarkers = showMarkers
        ? {
            2: { tone: 'warning', symbol: '▲', label: 'Warning' },
            3: { tone: 'error', symbol: '●', label: 'Error' },
          }
        : undefined;
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Server log'],
      ['font-family', 'mono'],
      ['line-numbers', true],
      ['rows', '5'],
    ]),
);
