import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F02',
    title: 'Custom separator',
    description: 'Use any glyph and colour as the separator.',
    expectedBehavior:
      'The new separator appears between all steps in the chosen colour.',
    controls: [
      { name: 'glyph', label: 'Glyph', type: 'text', default: '→' },
      {
        name: 'colour',
        label: 'Colour',
        type: 'text',
        default: 'currentColor',
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'separatorTemplate',
        description: 'Use any glyph and colour as the separator.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', shortLabel: 'Home', href: '#home', icon: '⌂' },
      { label: 'Documentation', shortLabel: 'Docs', href: '#docs' },
      {
        label: 'Getting started with the component library',
        shortLabel: 'Start',
        href: '#start',
      },
    ];
    trail.separatorTemplate = () => {
      const mark = document.createElement('span');
      mark.textContent = String(values.glyph || '→');
      mark.style.color = String(values.colour || 'currentColor');
      return mark;
    };
  },
);
