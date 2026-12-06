import type { WarCheckbox } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';

const features = [
  [
    'Named checkbox groups',
    'Share a name to query selected values and submit a coherent multi-value field.',
  ],
  [
    'Select-all parent',
    'A parent checkbox selects all children and displays their partial state.',
  ],
  [
    'Nested hierarchy',
    'Selection cascades through nested parents and updates ancestors.',
  ],
  [
    'Mutually exclusive set',
    'Allow only one checked member while retaining checkbox presentation.',
  ],
  [
    'Minimum and maximum selection',
    'Enforce a group maximum and announce when the selection falls below its minimum.',
  ],
  [
    'Group-level change event',
    'Listen once for the complete selected-value list after a member changes.',
  ],
  [
    'Partial selection summary',
    'Read none, partial, or all and the selected count from the group.',
  ],
  [
    'Synchronized disabled state',
    'Disable a whole group and opt an individual member back in.',
  ],
  [
    'Optimistic group update',
    'Apply changes immediately, then confirm them or roll the group back.',
  ],
  [
    'Filtered select-all',
    'Select only the visible members while keeping filtered-out values unchanged.',
  ],
  [
    'Cross-group selection mirror',
    'Keep a summary checkbox synchronized with a checkbox in another group.',
  ],
  [
    'Group clear and reset',
    'Clear the group or restore each member to its default checked value.',
  ],
] as const;

const sources = {
  html: '<fieldset><legend>Topics</legend><war-checkbox name="topics" value="api" label="API guides"></war-checkbox><war-checkbox name="topics" value="examples" label="Examples"></war-checkbox></fieldset>',
  react:
    '<fieldset><legend>Topics</legend><WarCheckbox name="topics" value="api" label="API guides" /><WarCheckbox name="topics" value="examples" label="Examples" /></fieldset>',
  angular:
    '<fieldset><legend>Topics</legend><war-checkbox name="topics" value="api" label="API guides"></war-checkbox><war-checkbox name="topics" value="examples" label="Examples"></war-checkbox></fieldset>',
  vue: '<fieldset><legend>Topics</legend><WarCheckbox name="topics" value="api" label="API guides" /><WarCheckbox name="topics" value="examples" label="Examples" /></fieldset>',
  blazor:
    '<fieldset><legend>Topics</legend><WarCheckbox Name="topics" Value="api" Label="API guides" /><WarCheckbox Name="topics" Value="examples" Label="Examples" /></fieldset>',
} as const;

export function checkboxGroupingExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A05-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox grouping feature: ${featureId}`);
  const controls: Control[] = [
    {
      name: 'exclusive',
      label: 'Exclusive selection',
      type: 'checkbox',
      default: index === 3,
    },
    {
      name: 'groupDisabled',
      label: 'Disable group',
      type: 'checkbox',
      default: index === 7,
    },
    {
      name: 'optimistic',
      label: 'Optimistic updates',
      type: 'checkbox',
      default: index === 8,
    },
    {
      name: 'visibleOnly',
      label: 'Visible members only',
      type: 'checkbox',
      default: index === 9,
    },
    {
      name: 'minSelected',
      label: 'Minimum selected',
      type: 'number',
      default: index === 4 ? 1 : 0,
      min: 0,
      max: 3,
    },
    {
      name: 'maxSelected',
      label: 'Maximum selected',
      type: 'number',
      default: index === 4 ? 2 : 0,
      min: 0,
      max: 3,
    },
  ];
  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls,
    api: [
      {
        kind: 'property',
        name: 'name, exclusive, minSelected, maxSelected',
        description:
          'Define group membership, exclusive behavior, and selection limits.',
      },
      {
        kind: 'property',
        name: 'parentId, childIds, groupDisabled, groupVisible, mirrorId',
        description:
          'Connect hierarchy, group disabled state, filtered selection, and mirrors.',
      },
      {
        kind: 'property',
        name: 'selectedCount, selectionSummary',
        description: 'Read the current group summary.',
      },
      {
        kind: 'method',
        name: 'getGroupCount, getGroupSelectedValues, selectGroup, clearGroup, resetGroup',
        description: 'Inspect or update named group members.',
      },
      {
        kind: 'method',
        name: 'confirmSelection, rollback',
        description: 'Confirm or revert an optimistic selection.',
      },
      {
        kind: 'event',
        name: 'war-checkbox-group-change',
        description: 'Receive the selected values and summary after a change.',
      },
    ],
    sources,
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const fieldset = doc.createElement('fieldset');
      const legend = doc.createElement('legend');
      legend.textContent = 'Topics';
      fieldset.append(legend);
      const members = ['api', 'examples', 'releases'].map((value) => {
        const checkbox = new Checkbox() as WarCheckbox;
        checkbox.name = 'topics';
        checkbox.id = `topic-${value}-${index}`;
        checkbox.value = value;
        checkbox.label = value[0]!.toUpperCase() + value.slice(1);
        checkbox.exclusive = Boolean(values.exclusive) || index === 3;
        checkbox.groupDisabled = Boolean(values.groupDisabled);
        checkbox.optimistic = Boolean(values.optimistic) || index === 8;
        checkbox.minSelected = Number(values.minSelected ?? 0);
        checkbox.maxSelected = Number(values.maxSelected ?? 0);
        checkbox.groupVisible = !(index === 9 && value === 'examples');
        fieldset.append(checkbox);
        return checkbox;
      });
      if (index === 1) {
        const parent = new Checkbox() as WarCheckbox;
        parent.label = 'Select all topics';
        parent.childIds = members.map((member) => member.id).join(' ');
        fieldset.prepend(parent);
      }
      if (index === 2) {
        members[0]!.childIds = `${members[1]!.id} ${members[2]!.id}`;
        members[1]!.parentId = members[0]!.id;
        members[2]!.parentId = members[0]!.id;
      }
      if (index === 7) members[1]!.groupDisabledOverride = 'enabled';
      if (index === 10) {
        const mirror = new Checkbox() as WarCheckbox;
        mirror.id = 'topic-summary-mirror';
        mirror.label = 'Footer summary';
        mirror.mirrorId = members[0]!.id;
        fieldset.append(mirror);
        members[0]!.mirrorId = mirror.id;
      }
      target.append(fieldset);
      const summary = doc.createElement('output');
      summary.setAttribute('aria-live', 'polite');
      summary.style.display = 'block';
      const update = () => {
        summary.textContent = `${members[0]!.selectionSummary}; ${members[0]!.selectedCount} selected; values=${members[0]!.getGroupSelectedValues().join(', ') || '(none)'}`;
      };
      fieldset.addEventListener('war-checkbox-group-change', update);
      target.append(summary);
      const actions: Array<[string, () => void]> = [
        ['Select all', () => members[0]!.selectGroup(true)],
        [
          'Select visible',
          () =>
            members[0]!.selectGroup(
              true,
              Boolean(values.visibleOnly) || index === 9,
            ),
        ],
        ['Clear', () => members[0]!.clearGroup()],
        ['Reset defaults', () => members[0]!.resetGroup()],
        ['Confirm', () => members[0]!.confirmSelection()],
        ['Rollback', () => members[0]!.rollback()],
      ];
      for (const [label, run] of actions) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
          run();
          update();
        });
        target.append(button);
      }
      update();
    },
  };
}
