import type { Example } from '../../lib/examples.js';
import { resizeContainer, resizePolicies, type ResizePolicy } from '@warlockcode/warui-core';
import { numberInput, select, slider } from '../../lib/dock-demo.js';
import { createSplitView, type SplitViewState } from '../../lib/dock-split-demo.js';

const source = `import { resizeContainer } from '@warlockcode/warui-core';

const panes = [
  { id: 'explorer', size: 200, min: 120, max: 320, resizePriority: 1 },
  { id: 'editor', size: 400, min: 200, resizePriority: 0 }, // absorbs first
  { id: 'inspector', size: 200, min: 120, max: 320, resizePriority: 2 },
];

// policy: 'proportional' | 'priority' | 'first' | 'last'
const event = resizeContainer(panes, 700, 'priority');
// event: { policy, previousSize: 800, containerSize: 700, delta: -100,
//          overflow: 0, sizes: [200, 300, 200] }

// Once the editor reaches its minimum, the next priority pane takes over.
resizeContainer(panes, 500, 'priority').sizes; // [100, 200, 200]
`;

export default {
  featureId: 'DOCK-A02-F08',
  title: 'Container-resize space distribution policy',
  description:
    'When the outer container grows or shrinks, a policy decides which panes absorb the change, so primary content stays stable.',
  expectedBehavior:
    "With 'priority', the editor absorbs all width changes until it reaches its min or max, then the next priority pane takes over. The policy applies only to container resizes; dragging a splitter works the same in every policy.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'split.resizePolicy',
      type: "'proportional' | 'priority' | 'first' | 'last'",
      description:
        "proportional distributes the delta by current size ratio; priority absorbs in ascending resizePriority order; first and last absorb in the first or last non-fixed pane. All cascade to the next pane when one reaches its min or max.",
    },
    {
      kind: 'Property',
      name: 'pane.resizePriority',
      type: 'number',
      description:
        'Lower values absorb first. Default 0. Ties are broken by document order. Fixed panes never absorb.',
    },
    {
      kind: 'Function',
      name: 'resizeContainer',
      type: '(panes, containerSize, policy?) => ContainerResizeEvent',
      description:
        'Distributes the difference between containerSize and the current total. Returns the new sizes and the containerResize event detail.',
    },
    {
      kind: 'Event',
      name: 'containerResize',
      type: '{ policy, previousSize, containerSize, delta, overflow, sizes }',
      description:
        'overflow is the signed amount no pane could absorb (for example when every pane is at its minimum); it is 0 otherwise.',
    },
    {
      kind: 'Note',
      name: 'Accessibility',
      description: 'No direct interaction. aria-valuenow of each splitter updates after a container resize.',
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
    let policy: ResizePolicy = 'priority';
    const state: SplitViewState = {
      orientation: 'horizontal',
      panes: [
        { id: 'Explorer', size: 200, min: 120, max: 320, resizePriority: 1 },
        { id: 'Editor', size: 400, min: 200, resizePriority: 0 },
        { id: 'Inspector', size: 200, min: 120, max: 320, resizePriority: 2 },
      ],
      splitters: [{}, {}],
      splitterSize: 4,
      hitAreaSize: 8,
      hoverDelay: 0,
      showHitArea: false,
    };
    const log = doc.createElement('p');
    log.setAttribute('role', 'status');
    const view = createSplitView(doc, state);

    const controls: HTMLElement[] = [
      select(
        doc,
        'Policy',
        ['priority', ...resizePolicies.filter((p) => p !== 'priority')].map((p) => ({
          value: p,
          label: p,
        })),
        (value) => {
          policy = value as ResizePolicy;
        },
      ),
      ...state.panes.map((pane) =>
        numberInput(doc, `Priority: ${pane.id ?? ''}`, pane.resizePriority ?? 0, (value) => {
          pane.resizePriority = value;
        }),
      ),
      slider(doc, 'Container width (px)', 300, 1100, 800, (value) => {
        const event = resizeContainer(state.panes, value, policy);
        view.setSizes(event.sizes);
        log.textContent = `containerResize (${event.policy}): ${Math.round(event.previousSize)} → ${Math.round(
          event.containerSize,
        )} px, delta ${Math.round(event.delta)}, overflow ${Math.round(event.overflow)}`;
      }),
    ];
    target.append(...controls, log, view.element);
  },
} satisfies Example;