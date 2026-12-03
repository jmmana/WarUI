import {
  check,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

const TONES = ['danger', 'warning', 'info', 'success'] as const;

export default dividerExample(
  {
    featureId: 'DIVI-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'In forced-colours mode lines use system colours and tones differ by line style (double, dashed, dotted) rather than colour; focus uses Highlight.',
    expectedBehavior:
      'All states stay visible; with the preview on, the high-contrast theme is applied. Real forced-colours mode is applied by the operating system.',
    api: [
      {
        kind: 'css',
        name: '@media (forced-colors: active)',
        description:
          'System colours for line, label, tooltip and focus; tones use distinct line styles.',
      },
    ],
    controls: [check('preview', 'High-contrast preview', true)],
    render(target, { preview }) {
      const doc = target.ownerDocument;
      const rows = TONES.map((tone) =>
        divider(doc, '', [
          ['label', `${tone} category`],
          ['tone', tone],
          ['collapsible', true],
          ...(preview ? ([['theme', 'high-contrast']] as const) : []),
        ]),
      );
      target.append(stage(doc, 'column', text(doc, 'Categories'), ...rows));
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'danger category'],
      ['tone', 'danger'],
      ['theme', 'high-contrast'],
    ]),
);
