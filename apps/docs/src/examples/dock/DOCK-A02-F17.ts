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
    [0.4, 0.6],
    [{ ...pane('left', 'Left'), collapsible: true }, pane('right', 'Right')],
  );

export default dockResizeExample(
  'DOCK-A02-F17',
  'Resize veto with cancelable before-events',
  'A listener refuses a change or edits it: block collapse, keep Left under 60%, or round to steps of 10%.',
  layout,
  {
    setup: ({ s, stage, el, log }) => {
      const rule = (label: string) => {
        const wrapper = el('label', ` ${label}`);
        const box = el('input', '', { type: 'checkbox' }) as HTMLInputElement;
        wrapper.prepend(box);
        stage.append(wrapper);
        return box;
      };
      const noCollapse = rule('Block collapse');
      const cap = rule('Block sizes over 60%');
      const round = rule('Round to 10%');
      s.vetoMessage = 'This size is not allowed';
      s.addEventListener('war-before-collapse', (event) => {
        if (noCollapse.checked) event.preventDefault();
      });
      s.addEventListener('war-before-resize', (event) => {
        const { detail } = event as CustomEvent<{
          proposedSizes: number[];
          setSizes(shares: number[]): void;
        }>;
        let left = detail.proposedSizes[0] ?? 0;
        if (round.checked) left = Math.round(left * 10) / 10;
        if (cap.checked) left = Math.min(left, 0.6);
        if (left !== detail.proposedSizes[0]) detail.setSizes([left, 1 - left]);
      });
      s.addEventListener('war-resize-rejected', () => log('resize refused'));
    },
    code: "s.addEventListener('war-before-collapse', (event) => event.preventDefault());\ns.addEventListener('war-before-resize', ({ detail }) => {\n  const [left] = detail.proposedSizes;\n  if (left > 0.6) detail.setSizes([0.6, 0.4]); // or event.preventDefault()\n});",
  },
);
