import type {
  WarButtonBreakpointMap,
  WarButtonNamedSize,
} from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F17',
    title: 'Container-query responsive sizing',
    description:
      'responsive="container" resolves breakpoint maps against the nearest CSS container ancestor rather than the viewport, with automatic @media fallback.',
    expectedBehavior:
      'In container mode, narrow and wide cards render different button sizes at the same viewport width; switching to viewport mode makes them match.',
    controls: [
      choice('responsive', 'Responsive mode', 'container', [
        'container',
        'viewport',
      ]),
      {
        name: 'narrowWidth',
        label: 'Left card width (px)',
        type: 'number',
        default: 260,
        min: 160,
        max: 720,
      },
      {
        name: 'wideWidth',
        label: 'Right card width (px)',
        type: 'number',
        default: 680,
        min: 200,
        max: 900,
      },
      {
        name: 'containerName',
        label: 'containerName (optional)',
        type: 'text',
        default: 'panel',
      },
    ],
    render(target, { responsive, narrowWidth, wideWidth, containerName }) {
      const doc = target.ownerDocument;
      const layout = doc.createElement('div');
      layout.style.display = 'flex';
      layout.style.flexWrap = 'wrap';
      layout.style.gap = 'var(--war-space-md)';

      for (const [label, width] of [
        ['Sidebar card', Number(narrowWidth)],
        ['Main panel', Number(wideWidth)],
      ] as const) {
        const card = doc.createElement('div');
        card.style.width = `${width}px`;
        card.style.maxWidth = '100%';
        card.style.padding = 'var(--war-space-sm)';
        card.style.border = '1px solid var(--war-color-border)';
        card.style.borderRadius = 'var(--war-radius-md)';
        card.style.containerType = 'inline-size';
        if (String(containerName).trim()) {
          card.style.containerName = String(containerName).trim();
        }

        const heading = doc.createElement('div');
        heading.style.fontSize = 'var(--war-font-size-xs)';
        heading.style.marginBottom = 'var(--war-space-xs)';
        heading.textContent = `${label} (${width}px)`;

        const el = button(doc, 'Card action', [
          ['responsive', String(responsive)],
          ...(String(containerName).trim()
            ? ([['container-name', String(containerName).trim()]] as [
                string,
                string,
              ][])
            : []),
        ]) as HTMLElement & {
          size: WarButtonBreakpointMap<WarButtonNamedSize>;
        };
        el.size = { base: 'xs', sm: 'lg' };

        card.append(heading, el);
        layout.append(card);
      }

      target.append(layout);
    },
  },
  (frame) =>
    buttonSource(frame, 'Card action', [
      ['responsive', 'container'],
      ['size', '{"base":"xs","md":"lg"}'],
    ]),
);
