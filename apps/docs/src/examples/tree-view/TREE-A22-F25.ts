import type { Example } from '../../lib/examples.js';
import {
  renderAnnouncements,
  renderChecklist,
  renderScreenReaderScript,
} from '../../lib/tree-view-conformance.js';
import {
  renderTreeView,
  TREE_VIEW_FILES,
  treeViewSources,
} from '../../lib/tree-view-example.js';

const example: Example = {
  featureId: 'TREE-A22-F25',
  title: 'Every gesture has a single-tap and a keyboard alternative',
  description:
    'Dragging is off. Tap a node, tap Move, tap the target and then the place; or use Enter, the arrows and Enter.',
  expectedBehavior:
    'Nothing needs a drag, a path or two fingers. Actions happen on release, so sliding off cancels. Each step of a move is announced.',
  element: 'war-tree-view',
  status: 'stable',
  api: [
    {
      kind: 'property',
      name: 'moveMode',
      type: 'boolean',
      description:
        'Shows the Move button and makes Enter pick a node up (attribute move-mode).',
    },
    {
      kind: 'property',
      name: 'moveTargetPicker',
      type: "'bar' | 'none'",
      description: 'The buttons above the tree, or your own.',
    },
    {
      kind: 'method',
      name: 'beginMove(key?)',
      type: 'Promise<boolean>',
      description: 'Picks up a node, or the selection that holds it.',
    },
    {
      kind: 'method',
      name: 'completeMove(targetKey?, place?)',
      type: 'Promise<boolean>',
      description: 'Drops before, inside or after the target.',
    },
    {
      kind: 'method',
      name: 'cancelMove()',
      description: 'Lets go without moving.',
    },
    {
      kind: 'event',
      name: 'war-node-move',
      description: 'Cancelable; a node is about to move.',
    },
  ],
  controls: [
    {
      type: 'select',
      name: 'input',
      label: 'Input mode',
      default: 'pointer',
      options: [
        { value: 'pointer', label: 'Single pointer only' },
        { value: 'keyboard', label: 'Keyboard only' },
      ],
    },
    { type: 'checkbox', name: 'moveMode', label: 'Move mode', default: true },
    { type: 'checkbox', name: 'drag', label: 'Drag to move', default: false },
    {
      type: 'checkbox',
      name: 'multiple',
      label: 'Select several nodes',
      default: false,
    },
    {
      type: 'checkbox',
      name: 'announcements',
      label: 'Show announcements',
      default: true,
    },
  ],
  sources: treeViewSources(' move-mode'),
  async render(target, values) {
    const settings = {
      input: values.input === 'keyboard' ? 'keyboard' : 'pointer',
      moveMode: values.moveMode !== false,
      drag: values.drag === true,
    } as const;
    const tree = await renderTreeView(target, {
      moveMode: settings.moveMode,
      reorderable: settings.drag,
      selectionMode: values.multiple === true ? 'multiple' : 'single',
      folderIcons: true,
      items: structuredClone(TREE_VIEW_FILES),
      defaultExpandedKeys: ['src', 'docs'],
    });
    target.append(
      renderChecklist(target.ownerDocument, settings),
      renderScreenReaderScript(target.ownerDocument),
    );
    if (values.announcements !== false)
      target.append(renderAnnouncements(tree));
  },
};

export default example;
