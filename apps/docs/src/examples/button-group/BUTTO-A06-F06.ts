import {
  buttonGroupExample,
  check,
  groupOf,
  groupSource,
  when,
} from '../../lib/button-group-example.js';

const labels = ['Draft', 'Review', 'Published'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F06',
    title: 'State attributes for styling',
    description:
      'Reflects hovered, selected, focused, disabled, loading and empty states via :state() and data-state.',
    expectedBehavior:
      'Interacting or toggling flags updates data-state and :state() immediately.',
    controls: [
      check('disabled', 'Disabled', false),
      check('loading', 'Loading', false),
      check('empty', 'Empty', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const items = values.empty === true ? [] : labels;
      const group = groupOf(doc, items, [
        ['label', 'Document status'],
        ['mode', 'single'],
        ['value', 'Draft'],
        ...when('disabled', values.disabled === true),
        ...when('loading', values.loading === true),
      ]);
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      const sync = (): void => {
        out.textContent = `data-state: ${group.getAttribute('data-state') ?? '(none)'}`;
      };
      for (const name of ['pointerenter', 'pointerleave', 'focusin', 'focusout', 'war-change']) {
        group.addEventListener(name, () => setTimeout(sync, 0));
      }
      target.append(group, out);
      setTimeout(sync, 0);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'Document status'],
      ['mode', 'single'],
      ['value', 'Draft'],
    ]),
);
