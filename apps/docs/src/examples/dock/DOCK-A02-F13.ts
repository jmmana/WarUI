import {
  dockResizeExample,
  pane,
  split,
} from '../../lib/dock-resize-example.js';

const layout = () =>
  split(
    'root',
    'horizontal',
    [0.3, 0.7],
    [
      pane('files', 'Files'),
      split(
        'right',
        'vertical',
        [0.6, 0.4],
        [pane('editor', 'Editor'), pane('terminal', 'Terminal')],
      ),
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F13',
  'Keyboard resizing of focused splitters',
  'Tab to a splitter: arrows move it one step, Shift and arrows a large step, Home and End go to the limits.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      const field = (
        label: string,
        value: number,
        apply: (v: number) => void,
      ) => {
        const wrapper = el('label', `${label} (%) `);
        const input = el('input', '', { type: 'number', min: '1', max: '50' });
        (input as HTMLInputElement).value = String(value);
        input.addEventListener('input', () =>
          apply(Number((input as HTMLInputElement).value) || value),
        );
        wrapper.append(input);
        stage.append(wrapper);
      };
      field('Step', 1, (v) => (s.keyboardStep = v));
      field('Large step', 10, (v) => (s.keyboardLargeStep = v));
      const legend = el(
        'p',
        'Left and Right: splitters between columns. Up and Down: between rows. Home and End: limits.',
      );
      stage.append(legend);
      button('Show key legend', () => {
        legend.hidden = !legend.hidden;
      });
    },
    code: 's.keyboardStep = 2; // percent of the split per arrow key\ns.keyboardLargeStep = 20; // with Shift',
  },
);
