import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const shapes = ['default', 'square', 'rounded', 'pill'] as const;

export default buttonExample(
  {
    featureId: 'BUTT-A02-F04',
    title: 'Shapes: default radius, square, rounded, pill',
    description:
      'Control corner geometry with shape while keeping the focus ring aligned to the button outline.',
    expectedBehavior:
      'Square renders radius 0, pill remains semicircular at every size/density, and the theme radius slider affects only default-shape buttons.',
    controls: [
      choice('shape', 'Preview shape', 'pill', [...shapes]),
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      {
        name: 'themeRadius',
        label: 'Theme radius (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 24,
      },
      check('outlined', 'Outlined variant', false),
    ],
    render(target, { shape, size, themeRadius, outlined }) {
      const doc = target.ownerDocument;
      const scope = doc.createElement('div');
      scope.style.setProperty('--war-radius-md', `${Number(themeRadius)}px`);
      scope.style.display = 'flex';
      scope.style.flexWrap = 'wrap';
      scope.style.gap = 'var(--war-space-sm)';

      for (const s of shapes) {
        const attrs: [string, string][] = [
          ['shape', s],
          ['size', String(size)],
        ];
        if (outlined) attrs.push(['variant', 'outlined']);
        scope.append(button(doc, s, attrs));
      }

      const previewAttrs: [string, string][] = [
        ['shape', String(shape)],
        ['size', String(size)],
        ['intent', 'secondary'],
      ];
      if (outlined) previewAttrs.push(['variant', 'outlined']);
      scope.append(button(doc, 'Preview', previewAttrs));
      target.append(scope);
    },
  },
  (frame) =>
    buttonSource(frame, 'Continue', [
      ['shape', 'pill'],
      ['size', 'md'],
    ]),
);
