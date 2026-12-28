import { addSelect, addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const row = (
  id: string,
  name: string,
  link: { linkGroup?: string; linkUnit?: string },
): DockNode => ({
  ...split(
    id,
    'horizontal',
    [0.3, 0.7],
    [
      pane(`${id}-label`, `${name} label`),
      pane(`${id}-value`, `${name} value`),
    ],
  ),
  splitters: [link],
});

/** Two rows; a pane beside the second makes their widths differ. */
const layout = (
  linkGroup: string | undefined = 'colA',
  linkUnit = 'percent',
  isNarrow = false,
): DockNode => {
  const link = { linkGroup, linkUnit };
  const second = row('second', 'Second', link);
  return split(
    'root',
    'vertical',
    [0.5, 0.5],
    [
      row('first', 'First', link),
      isNarrow
        ? split(
            'lower',
            'horizontal',
            [0.75, 0.25],
            [second, pane('side', 'Side')],
          )
        : second,
    ],
  );
};

export default dockResizeExample(
  'DOCK-A02-F24',
  'Linked splitters across sibling splits',
  'The two column borders move together; hover or focus one and both light up. Limits of either row hold both.',
  () => layout(),
  {
    setup: ({ s, stage, el, log }) => {
      const style = el('style');
      stage.append(style);
      const panel = { stage, el };
      let isLinked = true;
      let isNarrow = false;
      let unit = 'percent';
      const show = () =>
        showLayout(s, layout(isLinked ? 'colA' : '', unit, isNarrow));
      addToggle(panel, 'Link', true, (isOn) => {
        isLinked = isOn;
        show();
      });
      addSelect(panel, 'Link unit', ['percent', 'pixels'], (value) => {
        unit = value;
        show();
      });
      addToggle(panel, 'Narrow second row', false, (isOn) => {
        isNarrow = isOn;
        show();
      });
      addToggle(panel, 'Show link indicators', false, (isOn) => {
        style.textContent = isOn
          ? 'war-dock-manager::part(linked) { outline: 2px dotted currentColor; }'
          : '';
      });
      s.addEventListener('war-resize-end', (event) => {
        const { detail } = event as CustomEvent<{
          linkedSplitterIds: string[];
        }>;
        log(`linked: ${detail.linkedSplitterIds.join(', ') || 'none'}`);
      });
    },
    code: "// on both sibling splits\n{ type: 'split', splitters: [{ linkGroup: 'colA', linkUnit: 'pixels' }] }\n// linkUnit: 'percent' (default) or 'pixels' from the start edge\n// event.detail.linkedSplitterIds lists the ones that moved along",
  },
);
