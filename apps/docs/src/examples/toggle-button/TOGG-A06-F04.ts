import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F04',
    title: 'Size scale and density',
    description:
      'size picks xs, sm, md or lg; density compacts or loosens padding and is inherited from a [density] ancestor.',
    expectedBehavior: 'Dimensions scale with size and density.',
    controls: [
      choice('size', 'size', 'md', ['xs', 'sm', 'md', 'lg']),
      choice('density', 'density', 'default', [
        'default',
        'compact',
        'spacious',
      ]),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      if (v.density !== 'default')
        row.setAttribute('density', String(v.density));
      for (const s of ['xs', 'sm', 'md', 'lg']) {
        row.append(
          toggleButton(doc, s, [['size', s === v.size ? s : String(v.size)]]),
        );
      }
      target.append(row);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['size', 'lg']]),
);
