import {
  cascadingLoader,
  type CascadingElement,
} from './cascading-select-kit.js';
import type { CascadingSpec } from './cascading-select-specs.js';

const show = (e: CascadingElement) => e.show();

export const cascadingSpecsA02: Record<string, CascadingSpec> = {
  'CASC-A02-F01': [
    'Column panels',
    'Each level opens in its own column and the active path stays highlighted.',
    {
      attributes: [
        ['open', true],
        ['column-width', '10rem'],
      ],
    },
  ],
  'CASC-A02-F02': [
    'Expand trigger',
    'Branches open on click or when the pointer rests on them.',
    {
      attributes: [['open', true]],
      actions: {
        Hover: (e) => {
          e['expandTrigger'] = 'hover';
        },
        Click: (e) => {
          e['expandTrigger'] = 'click';
        },
      },
    },
  ],
  'CASC-A02-F03': [
    'Hover intent',
    'A hover delay avoids switching branches while the pointer crosses options.',
    {
      attributes: [
        ['open', true],
        ['expand-trigger', 'hover'],
        ['hover-delay', '300'],
      ],
    },
  ],
  'CASC-A02-F04': [
    'Placement and flipping',
    'The popup is placed as asked and flips when there is no room.',
    { attributes: [['placement', 'top-end']], actions: { Open: show } },
  ],
  'CASC-A02-F05': [
    'Column size and scrolling',
    'Columns have a width and a maximum height, then scroll.',
    {
      attributes: [
        ['open', true],
        ['max-height', '6rem'],
        ['column-width', '9rem'],
      ],
    },
  ],
  'CASC-A02-F06': [
    'Display modes',
    'The same tree as columns, fly-out menu or accordion.',
    {
      attributes: [['open', true]],
      actions: {
        Columns: (e) => {
          e['display'] = 'columns';
        },
        Menu: (e) => {
          e['display'] = 'menu';
        },
        Accordion: (e) => {
          e['display'] = 'accordion';
        },
      },
    },
  ],
  'CASC-A02-F07': [
    'Small-screen drill-down',
    'One level shows at a time with a back button.',
    {
      attributes: [
        ['open', true],
        ['compact-mode', 'always'],
      ],
    },
  ],
  'CASC-A02-F08': [
    'Path header in the popup',
    'A header shows the path; clicking a step goes back to it.',
    {
      attributes: [
        ['open', true],
        ['path-header', true],
      ],
    },
  ],
  'CASC-A02-F09': [
    'Expand arrows and loading marks',
    'Custom icons mark branches and loading.',
    {
      attributes: [
        ['open', true],
        ['expand-icon', '▸'],
        ['loading-icon', '⏳'],
      ],
    },
  ],
  'CASC-A02-F10': [
    'Scroll active into view',
    'The active option scrolls into view when the popup opens.',
    { attributes: [['scroll-behavior', 'auto']], actions: { Open: show } },
  ],
  'CASC-A02-F11': [
    'Open and close control',
    'Open state is controllable and closing is configurable.',
    {
      actions: {
        Open: show,
        Close: (e) => e.hide(),
        'Stay open on select': (e) => {
          e['closeOnSelect'] = false;
        },
      },
      events: ['war-openchange'],
    },
  ],
  'CASC-A02-F12': [
    'Inline always-open mode',
    'The columns are always visible in the page.',
    {
      attributes: [
        ['inline', true],
        ['height', '9rem'],
      ],
    },
  ],
};
void cascadingLoader;
