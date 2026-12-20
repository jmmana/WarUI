import type { TreeAuditCriterion } from './tree-a11y-types.js';

export const TREE_A11Y_MESSAGES: Record<string, string> = {
  expanded:
    '{label} expanded, {count, plural, one {# child} other {# children}}',
  collapsed: '{label} collapsed',
  loading: 'Loading children of {label}',
  stillLoading: 'Still loading children of {label}',
  loaded:
    '{label}: {count, plural, one {# child loaded} other {# children loaded}}',
  empty: '{label} has no children',
  loadError: 'Could not load children of {label}. Press Enter to retry.',
  moved: '{label} moved to position {position} of {size}',
  moveBlocked: '{label} cannot move: {reason}',
  filtered: '{count, plural, one {# row matches} other {# rows match}}',
  sorted: 'Sorted',
  noPreviousSibling: 'there is no previous sibling',
  alreadyRoot: 'it is already at the top level',
  helpTitle: 'Keyboard shortcuts',
  viewApplied: 'View applied',
  batchApplied: 'Changes applied',
  helpClose: 'Close',
  emptyState: 'No rows',
  gridLabel: 'Tree grid',
  levelDescription: 'Level {level}',
  busy: 'Loading',
};

export // criterion id, title, level, coverage
const WCAG: readonly [
  string,
  string,
  'A' | 'AA',
  TreeAuditCriterion['coverage'],
][] = [
  ['1.1.1', 'Non-text Content', 'A', 'partial'],
  ['1.2.1', 'Audio-only and Video-only', 'A', 'manual'],
  ['1.2.2', 'Captions (Prerecorded)', 'A', 'manual'],
  ['1.2.3', 'Audio Description or Media Alternative', 'A', 'manual'],
  ['1.2.4', 'Captions (Live)', 'AA', 'manual'],
  ['1.2.5', 'Audio Description (Prerecorded)', 'AA', 'manual'],
  ['1.3.1', 'Info and Relationships', 'A', 'automated'],
  ['1.3.2', 'Meaningful Sequence', 'A', 'partial'],
  ['1.3.3', 'Sensory Characteristics', 'A', 'manual'],
  ['1.3.4', 'Orientation', 'AA', 'manual'],
  ['1.3.5', 'Identify Input Purpose', 'AA', 'partial'],
  ['1.4.1', 'Use of Color', 'A', 'partial'],
  ['1.4.2', 'Audio Control', 'A', 'manual'],
  ['1.4.3', 'Contrast (Minimum)', 'AA', 'partial'],
  ['1.4.4', 'Resize Text', 'AA', 'manual'],
  ['1.4.5', 'Images of Text', 'AA', 'manual'],
  ['1.4.10', 'Reflow', 'AA', 'manual'],
  ['1.4.11', 'Non-text Contrast', 'AA', 'partial'],
  ['1.4.12', 'Text Spacing', 'AA', 'manual'],
  ['1.4.13', 'Content on Hover or Focus', 'AA', 'partial'],
  ['2.1.1', 'Keyboard', 'A', 'automated'],
  ['2.1.2', 'No Keyboard Trap', 'A', 'automated'],
  ['2.1.4', 'Character Key Shortcuts', 'A', 'partial'],
  ['2.2.1', 'Timing Adjustable', 'A', 'partial'],
  ['2.2.2', 'Pause, Stop, Hide', 'A', 'partial'],
  ['2.3.1', 'Three Flashes or Below Threshold', 'A', 'partial'],
  ['2.4.1', 'Bypass Blocks', 'A', 'manual'],
  ['2.4.2', 'Page Titled', 'A', 'manual'],
  ['2.4.3', 'Focus Order', 'A', 'automated'],
  ['2.4.4', 'Link Purpose (In Context)', 'A', 'partial'],
  ['2.4.5', 'Multiple Ways', 'AA', 'manual'],
  ['2.4.6', 'Headings and Labels', 'AA', 'partial'],
  ['2.4.7', 'Focus Visible', 'AA', 'partial'],
  ['2.4.11', 'Focus Not Obscured (Minimum)', 'AA', 'partial'],
  ['2.5.1', 'Pointer Gestures', 'A', 'partial'],
  ['2.5.2', 'Pointer Cancellation', 'A', 'manual'],
  ['2.5.3', 'Label in Name', 'A', 'partial'],
  ['2.5.4', 'Motion Actuation', 'A', 'manual'],
  ['2.5.7', 'Dragging Movements', 'AA', 'partial'],
  ['2.5.8', 'Target Size (Minimum)', 'AA', 'partial'],
  ['3.1.1', 'Language of Page', 'A', 'partial'],
  ['3.1.2', 'Language of Parts', 'AA', 'partial'],
  ['3.2.1', 'On Focus', 'A', 'automated'],
  ['3.2.2', 'On Input', 'A', 'partial'],
  ['3.2.3', 'Consistent Navigation', 'AA', 'manual'],
  ['3.2.4', 'Consistent Identification', 'AA', 'manual'],
  ['3.2.6', 'Consistent Help', 'A', 'manual'],
  ['3.3.1', 'Error Identification', 'A', 'partial'],
  ['3.3.2', 'Labels or Instructions', 'A', 'partial'],
  ['3.3.3', 'Error Suggestion', 'AA', 'manual'],
  ['3.3.4', 'Error Prevention (Legal, Financial, Data)', 'AA', 'manual'],
  ['3.3.7', 'Redundant Entry', 'A', 'manual'],
  ['3.3.8', 'Accessible Authentication (Minimum)', 'AA', 'manual'],
  ['4.1.2', 'Name, Role, Value', 'A', 'automated'],
  ['4.1.3', 'Status Messages', 'AA', 'partial'],
];

export const DEFAULT_BINDINGS: Record<string, string> = {
  expandSiblings: '*',
  help: '?',
  moveUp: 'Ctrl+Alt+ArrowUp',
  moveDown: 'Ctrl+Alt+ArrowDown',
  indent: 'Ctrl+Alt+ArrowRight',
  outdent: 'Ctrl+Alt+ArrowLeft',
};

export const BINDING_LABELS: Record<string, string> = {
  expandSiblings: 'Expand all siblings',
  help: 'Show keyboard shortcuts',
  moveUp: 'Move row up',
  moveDown: 'Move row down',
  indent: 'Indent row',
  outdent: 'Outdent row',
};

export const NAV_LABELS: [string, string][] = [
  ['ArrowUp / ArrowDown', 'Previous or next row'],
  [
    'ArrowRight / ArrowLeft',
    'Expand, collapse or move between parent and child',
  ],
  ['Home / End', 'First or last row or cell'],
  ['Page Up / Page Down', 'Move by one page'],
  ['Space', 'Toggle selection'],
  ['Enter / F2', 'Edit the cell'],
];

export const fold = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
