import type { Example } from '../../lib/examples.js';
import { splitterGeometry } from '@warlockcode/warui-core';
import { slider, toggle } from '../../lib/dock-demo.js';
import { createSplitView, type SplitViewState } from '../../lib/dock-split-demo.js';

const source = `import { splitterGeometry, isInSplitterHitArea, splitterCss } from '@warlockcode/warui-core';

// 1px hairline with an 8px grab area centred on it.
const geometry = splitterGeometry(1, 8);
// { size: 1, hitAreaSize: 8, hitOffset: -3.5 }
// Only geometry.size takes layout space.

isInSplitterHitArea(-3, geometry); // true: within the hit area
isInSplitterHitArea(5, geometry);  // false

// Style through theme tokens:
// --war-splitter-color, --war-splitter-hover-color, --war-splitter-active-color
document.head.append(Object.assign(document.createElement('style'), { textContent: splitterCss }));
`;

export default {
  featureId: 'DOCK-A02-F09',
  title: 'Splitter thickness and extended hit area',
  description:
    'The visual thickness of a splitter is configured separately from its invisible grab area, so a 1px hairline is still easy to grab.',
  expectedBehavior:
    'Hover highlighting appears anywhere within the hit area after the configured delay and is removed on pointer leave. The hit area overlaps pane content without stealing clicks outside its bounds. A thickness of 0 stays usable and keeps a visible focus ring.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'splitter.size',
      type: 'number',
      description: 'Visual thickness in px (0 or more). The only value that affects layout space. Default 4.',
    },
    {
      kind: 'Property',
      name: 'splitter.hitAreaSize',
      type: 'number',
      description:
        'Pointer target size in px, centred on the splitter. Never smaller than the thickness and at least 1px. Default 8. It is painted above pane content, including scrollbars inside its bounds, and above neighbouring nested splitters.',
    },
    {
      kind: 'Function',
      name: 'splitterGeometry',
      type: '(size?: number, hitAreaSize?: number) => SplitterGeometry',
      description: 'Resolves thickness, hit area and the hit area offset.',
    },
    {
      kind: 'Function',
      name: 'createHoverHighlight',
      type: '(delayMs: number | (() => number), onChange) => HoverHighlight',
      description: 'Calls onChange(true) after the delay and onChange(false) on leave.',
    },
    {
      kind: 'Theme token',
      name: '--war-splitter-color',
      description: 'Resting colour of the splitter.',
    },
    {
      kind: 'Theme token',
      name: '--war-splitter-hover-color',
      description: 'Colour while hovered (after the hover delay) and for the focus ring.',
    },
    {
      kind: 'Theme token',
      name: '--war-splitter-active-color',
      description: 'Colour while dragging.',
    },
    {
      kind: 'Note',
      name: 'Forced colors',
      description:
        'In forced-colors mode the tokens are replaced by ButtonText and Highlight system colours, and the focus ring uses Highlight.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const state: SplitViewState = {
      orientation: 'horizontal',
      panes: [
        { id: 'Left', size: 160, min: 40 },
        { id: 'Center', size: 240, min: 40 },
        { id: 'Right', size: 160, min: 40 },
      ],
      splitters: [{}, {}],
      splitterSize: 1,
      hitAreaSize: 8,
      hoverDelay: 100,
      showHitArea: false,
    };
    const readout = doc.createElement('p');
    readout.setAttribute('role', 'status');
    const view = createSplitView(doc, state);
    const update = (): void => {
      const geometry = splitterGeometry(state.splitterSize, state.hitAreaSize);
      readout.textContent = `Layout thickness: ${geometry.size}px; hit area: ${geometry.hitAreaSize}px (never smaller than the thickness)`;
      view.refresh();
    };
    update();
    target.append(
      slider(doc, 'Visual thickness (px)', 0, 12, state.splitterSize, (value) => {
        state.splitterSize = value;
        update();
      }),
      slider(doc, 'Hit area (px)', 4, 24, state.hitAreaSize, (value) => {
        state.hitAreaSize = value;
        update();
      }),
      toggle(doc, 'Show hit area', false, (checked) => {
        state.showHitArea = checked;
        update();
      }),
      slider(
        doc,
        'Hover delay (ms)',
        0,
        500,
        state.hoverDelay,
        (value) => {
          state.hoverDelay = value;
        },
        50,
      ),
      readout,
      view.element,
    );
  },
} satisfies Example;