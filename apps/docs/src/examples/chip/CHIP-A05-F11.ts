import {
  check,
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

const ZOOM_SCALE: Record<string, string> = {
  '100% (1x)': '1',
  '200% (2x)': '1.5',
  '400% (4x)': '2',
};

export default chipExample(
  {
    featureId: 'CHIP-A05-F11',
    title: 'Touch and magnification',
    description:
      'Chips size in relative units, wrap labels instead of overflowing horizontally under high zoom, and enforce at least 44 px (2.75rem) touch targets on coarse pointers or when touch-targets is set.',
    expectedBehavior:
      'Increasing zoom or enabling touch-targets enlarges targets and wraps long text cleanly inside the viewport without horizontal scrolling.',
    controls: [
      choice('zoom', 'Zoom / text scale', '200% (2x)', Object.keys(ZOOM_SCALE)),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      check('touchTargets', 'Touch targets (44px)', true),
    ],
    render(target, { zoom, size, touchTargets }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['variant', 'input'],
        ['size', String(size)],
        ['label', 'Accessible responsive chip label'],
      ];
      if (touchTargets) attrs.push(['touch-targets', true]);

      const el = chip(doc, '', attrs);
      const scale = ZOOM_SCALE[String(zoom)] ?? '1';
      el.style.setProperty('--war-chip-font-scale', scale);

      const viewport = doc.createElement('div');
      viewport.style.maxInlineSize = '16rem';
      viewport.style.padding = 'var(--war-space-sm)';
      viewport.style.border = '1px dashed var(--war-color-border)';
      viewport.append(row(doc, el));

      const note = readout(
        doc,
        `Scale ${scale}x, size="${String(size)}", touch-targets=${Boolean(touchTargets)}.`,
      );
      target.append(viewport, note);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['variant', 'input'],
      ['size', 'md'],
      ['touch-targets', true],
      ['label', 'Accessible responsive chip label'],
    ]),
);
