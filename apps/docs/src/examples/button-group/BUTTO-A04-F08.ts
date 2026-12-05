import {
  buttonGroup,
  buttonGroupExample,
  buttonGroupSource,
  choice,
  withReadout,
} from '../../lib/button-group-example.js';

const sets: Record<string, readonly Record<string, unknown>[]> = {
  compact: [
    { id: 'cut', title: 'Cut' },
    { id: 'copy', title: 'Copy' },
    { id: 'paste', title: 'Paste', isOff: true },
  ],
  extended: [
    { id: 'cut', title: 'Cut' },
    { id: 'copy', title: 'Copy' },
    { id: 'paste', title: 'Paste' },
    { id: 'duplicate', title: 'Duplicate' },
    { id: 'archive', title: 'Archive' },
  ],
};

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F08',
    title: 'Data-driven rendering',
    description:
      'Renders buttons from an options array with custom field names and efficient in-place DOM updates.',
    expectedBehavior:
      'Switching the dataset updates only changed options while keeping valid selection state.',
    controls: [
      choice('dataset', 'Dataset', 'compact', ['compact', 'extended']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const key = String(values.dataset ?? 'compact');
      const group = buttonGroup(doc, '', [
        ['label', 'Data-driven actions'],
        ['mode', 'single'],
      ]) as HTMLElement & {
        options?: readonly Record<string, unknown>[];
        optionFields?: Record<string, string>;
      };
      group.optionFields = {
        value: 'id',
        label: 'title',
        disabled: 'isOff',
      };
      group.options = sets[key] ?? sets.compact;
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    buttonGroupSource(frame, '', [
      ['label', 'Data-driven actions'],
      ['mode', 'single'],
    ]),
);
