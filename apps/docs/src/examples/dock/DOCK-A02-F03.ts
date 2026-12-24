import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

/** H[Sidebar | V[Editor, H[Terminal | Problems]]], cut at the depth asked for. */
function layout(depth = 3): DockNode {
  const bottom =
    depth > 2
      ? split(
          'bottom',
          'horizontal',
          [0.5, 0.5],
          [pane('terminal', 'Terminal'), pane('problems', 'Problems')],
        )
      : pane('terminal', 'Terminal');
  let right: DockNode =
    depth > 1
      ? split(
          'right',
          'vertical',
          [0.65, 0.35],
          [pane('editor', 'Editor'), bottom],
        )
      : pane('editor', 'Editor');
  for (let level = 4; level <= depth; level += 1)
    right = split(
      `level-${level}`,
      level % 2 ? 'vertical' : 'horizontal',
      [0.75, 0.25],
      [right, pane(`extra-${level}`, `Panel ${level}`)],
    );
  return split(
    'root',
    'horizontal',
    [0.25, 0.75],
    [pane('sidebar', 'Sidebar'), right],
  );
}

export default dockResizeExample(
  'DOCK-A02-F03',
  'Nested mixed-orientation splits',
  'Each splitter resizes only the panes of its own split; the inner panes keep their ratios.',
  () => layout(),
  {
    setup: ({ s, stage, button, el }) => {
      const tree = el('pre', '');
      tree.setAttribute('aria-label', 'Layout tree');
      tree.style.cssText = 'max-block-size:12rem;overflow:auto';
      const outline = el(
        'style',
        'war-dock-manager::part(group) { outline: 2px dashed currentColor; outline-offset: -4px; }',
      );
      const draw = () => {
        const walk = (node: DockNode, level: number): string =>
          `${'  '.repeat(level)}${node.id} ${node.type}${
            node.type === 'split'
              ? ` ${(node['sizes'] as number[]).map((v) => `${Math.round(v * 100)}%`).join(' ')}`
              : ''
          }\n${(node.children ?? []).map((child) => walk(child, level + 1)).join('')}`;
        const root = s.getLayout()?.root;
        tree.textContent = root ? walk(root, 0) : '';
      };
      for (const depth of [1, 2, 3, 4, 6])
        button(`Depth ${depth}`, async () => {
          showLayout(s, layout(depth));
          await s.updateComplete;
          draw();
        });
      button('Show split outlines', () => {
        if (outline.isConnected) outline.remove();
        else stage.append(outline);
      });
      s.addEventListener('war-resize-end', draw);
      stage.append(tree);
      void s.updateComplete.then(draw);
    },
    code: "// split nodes nest: a child of a split can be another split\ns.addEventListener('war-resize-end', () => console.log(s.getLayout()));",
  },
);
