import { addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const row = (id: string, name: string, linkGroup?: string): DockNode => ({
  ...split(
    id,
    'horizontal',
    [0.3, 0.7],
    [
      pane(`${id}-label`, `${name} label`),
      pane(`${id}-value`, `${name} value`),
    ],
  ),
  splitters: [{ linkGroup }],
});

const layout = (linkGroup?: string): DockNode =>
  split(
    'root',
    'vertical',
    [0.5, 0.5],
    [row('first', 'First', linkGroup), row('second', 'Second', linkGroup)],
  );

export default dockResizeExample(
  'DOCK-A02-F24',
  'Linked splitters across sibling splits',
  'The two column borders move together; hover or focus one and both light up. Limits of either row hold both.',
  () => layout('colA'),
  {
    setup: ({ s, stage, el, log }) => {
      const style = el('style');
      stage.append(style);
      const panel = { stage, el };
      addToggle(panel, 'Link', true, (isOn) =>
        showLayout(s, layout(isOn ? 'colA' : undefined)),
      );
      addToggle(panel, 'Show link indicators', false, (isOn) => {
        style.textContent = isOn
          ? 'war-dock-manager::part(divider)[data-link] { outline: 2px dotted currentColor; }'
          : '';
      });
      s.addEventListener('war-resize-end', (event) => {
        const { detail } = event as CustomEvent<{
          linkedSplitterIds: string[];
        }>;
        log(`linked: ${detail.linkedSplitterIds.join(', ') || 'none'}`);
      });
    },
    code: "// on both sibling splits\n{ type: 'split', splitters: [{ linkGroup: 'colA' }] }\n// event.detail.linkedSplitterIds lists the ones that moved along",
  },
);
