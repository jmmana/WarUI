export interface RendererNode {
  readonly tag: string;
  readonly role?: string;
  readonly attrs?: Readonly<Record<string, string>>;
  readonly text?: string;
  readonly children?: readonly RendererNode[];
}

export interface RendererFinding {
  readonly code:
    | 'grid-role-inside-cell'
    | 'missing-name'
    | 'positive-tabindex'
    | 'hidden-focusable'
    | 'nested-interactive';
  readonly path: string;
  readonly message: string;
}

const gridRoles = new Set([
  'grid',
  'row',
  'rowgroup',
  'gridcell',
  'columnheader',
  'rowheader',
  'treegrid',
]);
const interactiveTags = new Set(['button', 'a', 'input', 'select', 'textarea']);
const interactiveRoles = new Set([
  'button',
  'link',
  'checkbox',
  'switch',
  'menuitem',
  'tab',
  'textbox',
]);

const isInteractive = (n: RendererNode) =>
  interactiveTags.has(n.tag) ||
  (n.role !== undefined && interactiveRoles.has(n.role));
const hasName = (n: RendererNode) =>
  !!(
    n.attrs?.['aria-label'] ||
    n.attrs?.['aria-labelledby'] ||
    n.attrs?.['title'] ||
    n.text?.trim()
  );

/** Walks the tree a custom renderer returned for one cell. */
export function validateRendererContract(
  root: RendererNode,
): RendererFinding[] {
  const out: RendererFinding[] = [];
  const walk = (
    node: RendererNode,
    path: string,
    insideInteractive: boolean,
    hidden: boolean,
  ) => {
    const here = `${path}${node.tag}`;
    if (node.role && gridRoles.has(node.role))
      out.push({
        code: 'grid-role-inside-cell',
        path: here,
        message: `Role ${node.role} breaks the grid structure.`,
      });
    const tab = node.attrs?.['tabindex'];
    if (tab !== undefined && Number(tab) > 0)
      out.push({
        code: 'positive-tabindex',
        path: here,
        message: 'Positive tabindex changes the tab order of the whole page.',
      });
    const interactive = isInteractive(node);
    if (interactive && !hasName(node))
      out.push({
        code: 'missing-name',
        path: here,
        message: 'Interactive element has no accessible name.',
      });
    if (interactive && insideInteractive)
      out.push({
        code: 'nested-interactive',
        path: here,
        message: 'Interactive element inside another interactive element.',
      });
    const isHidden = hidden || node.attrs?.['aria-hidden'] === 'true';
    if (isHidden && interactive && tab !== '-1')
      out.push({
        code: 'hidden-focusable',
        path: here,
        message: 'Focusable element is hidden from assistive technology.',
      });
    for (const child of node.children ?? [])
      walk(child, `${here} > `, insideInteractive || interactive, isHidden);
  };
  walk(root, '', false, false);
  return out;
}
