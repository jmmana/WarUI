import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA05: Record<string, TransferSpec> = {
  'TRAN-A05-F01': [
    'Default item rendering with text and value fields',
    'Changing textField re-renders every label in both panels immediately without losing selection or transferred state. Changing valueField keeps the same items in the target because keys are remapped consistently. The disabled item renders dim',
    {
      items: transferPeople.map((p) => ({
        id: p.key,
        name: p.label,
        team: p.description,
        off: p.disabled,
        note: p.description,
        pic: 'x.png',
        tag: 'new',
      })),
      props: { textField: 'name', valueField: 'id', itemDisabledField: 'off' },
    },
  ],
  'TRAN-A05-F02': [
    'Custom item template / slot',
    "Selecting a preset swaps the template live. The checkbox and focus outline remain provided by the component around the custom content. Template context values update when an item is checked or moved, for example panel changes from 'source' ",
    {
      items: transferPeople.map((p) => ({
        id: p.key,
        name: p.label,
        team: p.description,
        off: p.disabled,
        note: p.description,
        pic: 'x.png',
        tag: 'new',
      })),
      props: {
        textField: 'name',
        valueField: 'id',
        itemTemplate: (c: { item: { name: string; team: string } }) =>
          `${c.item.name} (${c.item.team})`,
      },
    },
  ],
  'TRAN-A05-F03': [
    'Icons and avatars in items',
    'Avatars render next to the labels. Broken or missing images fall back to coloured initials derived from the label. Switching to icon mode shows the icon set by iconField per item. Size and shape change immediately and the item height adapts',
    {
      items: transferPeople.map((p) => ({
        id: p.key,
        name: p.label,
        team: p.description,
        off: p.disabled,
        note: p.description,
        pic: 'x.png',
        tag: 'new',
      })),
      props: {
        textField: 'name',
        valueField: 'id',
        avatarField: 'pic',
        avatarShape: 'circle',
        leadingVisualSize: '2rem',
      },
    },
  ],
  'TRAN-A05-F04': [
    'Secondary text line',
    'Turning secondary text on increases item height uniformly. Descriptions longer than the line limit are clamped with an ellipsis, and the full text is available on hover or focus through a tooltip.',
    {
      items: transferPeople.map((p) => ({
        id: p.key,
        name: p.label,
        team: p.description,
        off: p.disabled,
        note: p.description,
        pic: 'x.png',
        tag: 'new',
      })),
      props: {
        textField: 'name',
        valueField: 'id',
        secondaryTextField: 'note',
        secondaryTextLines: 1,
      },
    },
  ],
  'TRAN-A05-F05': [
    'Badges and status chips',
    'Badges align to the trailing edge in both panels. Style changes apply globally. Badge colour is never the only signal, because the badge always has a text or icon label.',
    {
      items: transferPeople.map((p) => ({
        id: p.key,
        name: p.label,
        team: p.description,
        off: p.disabled,
        note: p.description,
        pic: 'x.png',
        tag: 'new',
      })),
      props: {
        textField: 'name',
        valueField: 'id',
        badgeField: 'tag',
        badgeStyle: 'pill',
      },
    },
  ],
  'TRAN-A05-F06': [
    'Panel titles and selection counters',
    'Counters update immediately as items are checked, moved or filtered. When filtering is active, the counter can reflect the filtered total. The custom header template replaces the default header but receives the same counts.',
    { props: { titles: ['Pool', 'Team'], showCounter: true } },
  ],
  'TRAN-A05-F07': [
    'Panel footer templates',
    'Footers stay pinned below the scrolling list when sticky is enabled. Clear all moves every target item back to the source. Footer heights are equalised across panels so the two lists stay aligned.',
    { props: { showFooter: true } },
  ],
  'TRAN-A05-F08': [
    'Empty-state templates',
    "The reason value changes according to the cause. The noMatches state offers a 'Clear filter' action. Empty states are vertically centred and keep the panel's minimum height.",
    {
      props: {
        emptyText: {
          source: {
            allTransferred: 'Everything moved',
            noData: 'Nothing here',
          },
          target: 'Drop items here',
        },
        defaultValue: [
          'read',
          'write',
          'delete',
          'share',
          'audit',
          'export',
          'import',
          'archive',
        ],
      },
    },
  ],
  'TRAN-A05-F09': [
    'Transfer button templates and labels',
    'Buttons disable when there is nothing to move. The count shown in templated buttons updates live. Calling execute from a custom template performs the same transfer as the built-in button.',
    {
      props: {
        showMoveAll: true,
        buttonLayout: 'stacked',
        buttonLabels: { moveToTarget: 'Add selected' },
      },
    },
  ],
  'TRAN-A05-F10': [
    'Density variants',
    'Changing density animates or instantly adjusts item heights, padding and avatar size. Scroll position is preserved relative to the focused item. In comfortable mode, touch targets are at least 44\u00d744 px.',
    { props: { density: 'compact' } },
  ],
  'TRAN-A05-F11': [
    'Horizontal and vertical (stacked) orientation',
    'In vertical mode, the panels stack, the button arrows rotate to point down and up, and the move semantics stay the same. Keyboard shortcuts adapt their direction accordingly.',
    { props: { orientation: 'vertical' } },
  ],
  'TRAN-A05-F12': [
    'Tabular multi-column item mode with column headers',
    'Both panels share the column definitions. Column headers stay sticky while scrolling. Hiding a column updates both panels. The checkbox occupies a fixed leading column.',
    {
      items: transferPeople,
      props: {
        viewMode: 'table',
        columns: [
          { field: 'label', title: 'Name' },
          { field: 'description', title: 'Team' },
        ],
      },
    },
  ],
  'TRAN-A05-F13': [
    'Column cell templates and alignment',
    'Changing the locale reformats currency in both panels. Alignment applies to both the header and the cells. Cell templates receive the row and the value.',
    {
      items: transferPeople,
      props: {
        viewMode: 'table',
        columns: [
          { field: 'label', title: 'Name' },
          {
            field: 'description',
            title: 'Team',
            align: 'end',
            format: (v: unknown) => String(v).toUpperCase(),
          },
        ],
      },
    },
  ],
  'TRAN-A05-F14': [
    'Grouped items with collapsible group headers',
    'Clicking a header or pressing Enter on it toggles the group. A collapsed group shows its item count. Transferring items regroups them in the target under the same group key. Groups with no items disappear.',
    {
      items: transferPeople,
      props: { groupBy: 'description', collapsibleGroups: true },
    },
  ],
  'TRAN-A05-F15': [
    'Group header templates with group-level selection',
    'The group checkbox shows checked, unchecked or indeterminate according to its items. Checking it selects every enabled item in the group, including items in collapsed groups.',
    {
      items: transferPeople,
      props: {
        groupBy: 'description',
        groupSelectable: true,
        collapsibleGroups: true,
      },
    },
  ],
  'TRAN-A05-F16': [
    'Tree / hierarchical items',
    'Nodes expand when the caret is clicked or the Right arrow is pressed. Moved leaves appear in the target either under their ancestors as non-selectable context or as a flat list.',
    {
      items: [{ key: 'all', label: 'Everyone', children: transferPeople }],
      props: { treeMode: true },
    },
  ],
  'TRAN-A05-F17': [
    'Cascading check behaviour in trees',
    "Parent checkboxes reflect their children's states. The emitted targetKeys change according to transferMode, for example only leaf ids versus the topmost fully checked node.",
    {
      items: [{ key: 'all', label: 'Everyone', children: transferPeople }],
      props: { treeMode: true, cascadeCheck: 'both' },
    },
  ],
  'TRAN-A05-F18': [
    'Responsive collapse to tabs on narrow screens',
    "Shrinking the frame below the breakpoint switches to tabs, and the tab labels include the counters. A 'Move n to Chosen' action bar appears when items are checked. Widening the frame restores the panels and keeps all state.",
    { props: { responsive: true, collapseBreakpoint: 600 } },
  ],
  'TRAN-A05-F19': [
    'Long text handling: truncation, wrapping and tooltips',
    'Ellipsis cuts the end of the text, middle mode keeps the start and the end, and wrap grows the item height. Tooltips appear only when text is actually truncated.',
    {
      items: [
        'A very long permission name that does not fit in the pane',
        'short',
      ],
      props: { textOverflow: 'middle', showOverflowTooltip: true },
    },
  ],
  'TRAN-A05-F20': [
    'RTL mirrored layout',
    'In RTL, the source panel appears on the right, the arrows point the correct way, indentation starts from the right, and keyboard Left/Right in trees swap their meaning according to the direction.',
    { props: { dir: 'rtl' } },
  ],
};
