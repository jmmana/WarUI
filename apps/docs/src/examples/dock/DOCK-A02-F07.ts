import type { Example } from '../../lib/examples.js';
import { resizeContainer } from '@warlockcode/warui-core';
import { slider, toggle } from '../../lib/dock-demo.js';
import { createSplitView, type SplitViewState } from '../../lib/dock-split-demo.js';

const source = `import { resizeSplitter, resizeContainer, splitterState } from '@warlockcode/warui-core';

const panes = [
  { id: 'main', size: 120, min: 40 },
  { id: 'console', size: 92, min: 30 },
  { id: 'status', size: 28, fixed: true }, // locks size, disables adjacent splitters
];

// Splitter 0 (main | console) is active, splitter 1 (console | status) is disabled.
splitterState(panes, 1, { focusableWhenDisabled: false }, 'vertical');
// { disabled: true, ariaDisabled: 'true', tabIndex: -1, cursor: 'default' }

resizeSplitter(panes, 1, 20);          // unchanged: [120, 92, 28]
resizeSplitter(panes, 0, 20);          // [140, 72, 28]
resizeSplitter(panes, 0, 20, { disabled: true }); // unchanged

// A fixed pane also keeps its size when the container resizes.
resizeContainer(panes, 300, 'last').sizes; // status stays 28
`;

export default {
  featureId: 'DOCK-A02-F07',
  title: 'Fixed-size and non-resizable panes',
  description:
    'A fixed pane locks its size and disables the splitters next to it. A single splitter can also be disabled. Use it for chrome such as a 28px status strip.',
  expectedBehavior:
    'Splitters next to a fixed pane show no resize cursor and ignore drags and keyboard input. Toggling fixed off restores dragging immediately. Disabled splitters are skipped by Tab unless "focusable when disabled" is on; then they are focusable and announced as disabled. The container slider never changes a fixed pane.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'pane.fixed',
      type: 'boolean',
      description:
        'Locks the pane size through drags, keyboard input and container resizes, and disables both adjacent splitters.',
    },
    {
      kind: 'Property',
      name: 'pane.resizable',
      type: 'boolean',
      description:
        'When false, disables the adjacent splitters only. The pane can still absorb container resizes. Default true.',
    },
    {
      kind: 'Property',
      name: 'splitter.disabled',
      type: 'boolean',
      description: 'Disables a single splitter. Pointer and keyboard resize input is ignored.',
    },
    {
      kind: 'Option',
      name: 'splitter.focusableWhenDisabled',
      type: 'boolean',
      description:
        "Disabled splitters always get aria-disabled='true'. By default they are removed from the Tab order (tabIndex -1); with this option they stay focusable and are announced as disabled.",
    },
    {
      kind: 'Function',
      name: 'splitterState',
      type: '(panes, index, splitter?, orientation?) => SplitterState',
      description: 'Returns disabled, ariaDisabled, tabIndex and cursor for a splitter.',
    },
    {
      kind: 'Function',
      name: 'resizeSplitter',
      type: '(panes, index, delta, splitter?) => number[]',
      description:
        'Returns new sizes clamped to min/max. Disabled splitters return the sizes unchanged. Flags are re-checked on every call, so toggling fixed during a drag takes effect on the next pointer move.',
    },
    {
      kind: 'Note',
      name: 'All panes fixed',
      description:
        'When every pane is fixed, a container resize changes nothing and the unabsorbed amount is reported as overflow.',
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
      orientation: 'vertical',
      panes: [
        { id: 'Main', size: 120, min: 40 },
        { id: 'Console', size: 92, min: 30 },
        { id: 'Status', size: 28, fixed: true },
      ],
      splitters: [{}, {}],
      splitterSize: 4,
      hitAreaSize: 8,
      hoverDelay: 0,
      showHitArea: false,
    };
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const report = (sizes: number[]): void => {
      status.textContent = `Sizes: ${sizes.map((s) => Math.round(s)).join(' / ')} px`;
    };
    const view = createSplitView(doc, state, report);
    report(state.panes.map((p) => p.size));

    const controls: HTMLElement[] = state.panes.map((pane) =>
      toggle(doc, `Fixed: ${pane.id ?? ''}`, pane.fixed === true, (checked) => {
        pane.fixed = checked;
        view.refresh();
      }),
    );
    [0, 1].forEach((index) => {
      controls.push(
        toggle(doc, `Disable splitter ${index + 1}`, false, (checked) => {
          state.splitters[index] = { ...state.splitters[index], disabled: checked };
          view.refresh();
        }),
      );
    });
    controls.push(
      toggle(doc, 'Focusable when disabled', false, (checked) => {
        state.splitters = state.splitters.map((s) => ({ ...s, focusableWhenDisabled: checked }));
        view.refresh();
      }),
      slider(doc, 'Container size (px)', 160, 400, 240, (value) => {
        const result = resizeContainer(state.panes, value, 'last');
        view.setSizes(result.sizes);
        report(result.sizes);
      }),
    );
    target.append(...controls, status, view.element);
  },
} satisfies Example;