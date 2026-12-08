import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

import { tooltipReferenceStates } from '@warlockcode/warui';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F12',
    title: 'Visual regression and diagnostics',
    description:
      'tooltipReferenceStates lists every state a screenshot or accessibility run should cover; tooltipReplay(seed) replays a failing order. The optional diagnostics panel is local, keyboard operable and off in production.',
    expectedBehavior:
      'The gallery shows each reference state in the chosen theme. With the panel on, the timings and warnings update and the Clear log button works from the keyboard.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
      check('panel', 'Diagnostics panel', true),
    ],
    render(target, { theme, panel }) {
      const { doc, tip } = demo(target);
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:1rem;padding:1rem';
      target.append(grid);
      for (const state of tooltipReferenceStates) {
        const cell = doc.createElement('figure');
        cell.style.margin = '0';
        const caption = doc.createElement('figcaption');
        caption.textContent = state.label;
        const trigger = doc.createElement('button');
        trigger.type = 'button';
        trigger.textContent = state.id;
        cell.append(caption);
        tip(
          trigger,
          {
            ...state.props,
            open: true,
            theme: String(theme) as 'light',
            perf: true,
            diagnosticsPanel: panel === true && state.id === 'default',
          } as never,
          cell,
        );
        grid.append(cell);
      }
    },
  },
  '<button type="button">default</button>',
  [
    ['perf', true],
    ['diagnostics-panel', true],
  ],
  "import { tooltipReferenceStates, tooltipReplay } from '@warlockcode/warui';\nfor (const state of tooltipReplay(42)) mount(state.props);",
);
