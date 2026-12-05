import { triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F07',
    title: 'State queries',
    description: 'Cycle the checkbox and inspect its derived boolean queries.',
    expectedBehavior:
      'Cycle the checkbox and inspect its derived boolean queries.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'checked, isChecked, isIndeterminate, isUnchecked',
        description:
          'Cycle the checkbox and inspect its derived boolean queries.',
      },
    ],
  },
  (control, target) => {
    const flags = target.ownerDocument.createElement('output');
    target.append(flags);
    const update = () => {
      flags.textContent =
        'Checked: ' +
        control.isChecked() +
        ' · Mixed: ' +
        control.isIndeterminate() +
        ' · Unchecked: ' +
        control.isUnchecked();
    };
    control.addEventListener('war-change', () => queueMicrotask(update));
    update();
  },
);
