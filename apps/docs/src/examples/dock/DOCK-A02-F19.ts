import { addSlider, addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (): DockNode =>
  split(
    'root',
    'horizontal',
    [0.25, 0.5, 0.25],
    [
      { ...pane('left', 'Left'), collapsible: true },
      pane('main', 'Main'),
      pane('right', 'Right'),
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F19',
  'Programmatic sizing API with optional animation',
  'Buttons set, reset and collapse panes from code, with a movement that is skipped for people who ask for less motion.',
  layout,
  {
    setup: ({ s, stage, el, button, log }) => {
      const options = {
        animate: true,
        duration: 200,
        respectReducedMotion: true,
      };
      const panel = { stage, el };
      addToggle(panel, 'Animate', true, (isOn) => (options.animate = isOn));
      addSlider(
        panel,
        'Duration (ms)',
        { min: 0, max: 1000, value: 200 },
        (value) => (options.duration = value),
      );
      addToggle(
        panel,
        'Respect reduced motion',
        true,
        (isOn) => (options.respectReducedMotion = isOn),
      );
      const run = (change: Promise<unknown>) =>
        change.catch((error: Error) => log(error.message));
      button('Focus main', () =>
        run(s.setSizes('root', [0.05, 0.9, 0.05], options)),
      );
      button('Equalize', () => run(s.setSizes('root', [1, 1, 1], options)));
      button('Reset', () => run(s.resetSizes(undefined, options)));
      button('Collapse left', () => run(s.collapsePane('left', options)));
      button('Expand left', () => run(s.expandPane('left', options)));
    },
    code: "await s.setSizes('root', [1, 2, 1], { animate: true, duration: 200 });\nawait s.resetSizes();\nawait s.collapsePane('left', { animate: true });",
  },
);
