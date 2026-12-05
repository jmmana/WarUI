import {
  buttonGroup,
  buttonGroupExample,
  choice,
  valuedSource,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Cut', 'cut'],
  ['Copy', 'copy'],
  ['Paste', 'paste'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F09',
    title: 'Data adapters',
    description:
      'Adapters (buttonGroupLabelsAdapter, buttonGroupRowsAdapter, buttonGroupDataAdapter) convert flat rows, string arrays, or nested API payloads to WarButtonGroupBinding and back (toModel / fromModel) without mutating host models.',
    expectedBehavior:
      'Switching the adapter changes the underlying host data shape while the rendered button group stays consistent.',
    controls: [
      choice('adapter', 'Adapter', 'rows', ['labels', 'rows', 'nested']),
    ],
    api: [
      {
        kind: 'function',
        name: 'buttonGroupLabelsAdapter, buttonGroupRowsAdapter, buttonGroupDataAdapter',
        description:
          'Bidirectional data adapters for label arrays, flat rows, and nested objects.',
      },
    ],
    async render(target, { adapter }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const group = buttonGroup(doc, '', [
        ['label', 'Clipboard'],
      ]) as InstanceType<typeof m.WarButtonGroup>;

      const data =
        adapter === 'labels'
          ? ['Cut', 'Copy', 'Paste']
          : adapter === 'rows'
            ? [
                { id: 'cut', title: 'Cut', locked: false, active: false },
                { id: 'copy', title: 'Copy', locked: false, active: true },
                { id: 'paste', title: 'Paste', locked: true, active: false },
              ]
            : {
                meta: { version: 2 },
                toolbar: {
                  selected: 'copy',
                  actions: [
                    { key: 'cut', text: 'Cut' },
                    { key: 'copy', text: 'Copy' },
                    { key: 'paste', text: 'Paste' },
                  ],
                },
              };

      const model =
        adapter === 'labels'
          ? m.buttonGroupLabelsAdapter().toModel(data as string[])
          : adapter === 'rows'
            ? m
                .buttonGroupRowsAdapter<{
                  id: string;
                  title: string;
                  locked: boolean;
                  active: boolean;
                }>(
                  {
                    label: 'title',
                    value: 'id',
                    disabled: 'locked',
                    pressed: 'active',
                  },
                  { mode: 'multiple', values: ['copy'] },
                )
                .toModel(
                  data as {
                    id: string;
                    title: string;
                    locked: boolean;
                    active: boolean;
                  }[],
                )
            : m
                .buttonGroupDataAdapter<{
                  meta: { version: number };
                  toolbar: {
                    selected: string;
                    actions: { key: string; text: string }[];
                  };
                }>(
                  (d) => ({
                    mode: 'single',
                    value: d.toolbar.selected,
                    items: d.toolbar.actions.map((a) => ({
                      label: a.text,
                      value: a.key,
                    })),
                  }),
                  (prev, next) => ({
                    ...prev,
                    toolbar: {
                      ...prev.toolbar,
                      selected:
                        typeof next.value === 'string'
                          ? next.value
                          : prev.toolbar.selected,
                    },
                  }),
                )
                .toModel(
                  data as {
                    meta: { version: number };
                    toolbar: {
                      selected: string;
                      actions: { key: string; text: string }[];
                    };
                  },
                );

      m.applyButtonGroupBinding(group, model);
      target.append(group);
      await group.updateComplete;

      const hostLine = doc.createElement('output');
      hostLine.style.display = 'block';
      hostLine.style.marginBlockStart = '0.5rem';
      hostLine.textContent = `host data: ${JSON.stringify(data)}`;

      const modelLine = doc.createElement('output');
      modelLine.style.display = 'block';
      modelLine.style.marginBlockStart = '0.25rem';
      modelLine.textContent = `model: ${JSON.stringify(model)}`;

      target.append(hostLine, modelLine);
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [['label', 'Clipboard']]);
    return frame === 'html'
      ? `${base}\n// applyButtonGroupBinding(group, buttonGroupRowsAdapter({ label: 'title', value: 'id' }).toModel(rows));`
      : base;
  },
);
