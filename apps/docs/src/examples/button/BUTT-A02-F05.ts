import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F05',
    title: 'Circle shape for icon-only buttons',
    description:
      'shape="circle" enforces equal width and height, centers the icon, visually hides any text children while keeping them accessible, and warns if no accessible name exists.',
    expectedBehavior:
      'Buttons remain circular (1:1 aspect ratio) at every size and density; text children stay in the accessible name but remain visually hidden.',
    controls: [
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      check('includeText', 'Include visually hidden text child', false),
      {
        name: 'ariaLabel',
        label: 'aria-label',
        type: 'text',
        default: 'Play media',
      },
    ],
    render(target, { size, density, includeText, ariaLabel }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-sm)';
      row.style.alignItems = 'center';

      const presets = [
        { icon: 'plus', label: String(ariaLabel || 'Play media') },
        { icon: 'check', label: 'Confirm' },
        { icon: 'close', label: 'Close' },
      ];

      for (const preset of presets) {
        const el = button(doc, includeText ? preset.label : '', [
          ['shape', 'circle'],
          ['size', String(size)],
          ['density', String(density)],
          ['start-icon', preset.icon],
        ]);
        if (preset.label.trim())
          el.setAttribute('aria-label', preset.label.trim());
        row.append(el);
      }

      target.append(row);
    },
  },
  (frame) =>
    buttonSource(frame, '', [
      ['shape', 'circle'],
      ['start-icon', 'close'],
      ['aria-label', 'Close dialog'],
    ]),
);
