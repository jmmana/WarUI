import {
  action,
  check,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F04',
    title: 'Profile header',
    description: 'A circular avatar and text lines mirror a profile header.',
    expectedBehavior:
      'Avatar and text placeholders show while loading and the profile card appears when loaded.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const avatar = skeleton(doc, [
        ['variant', 'circle'],
        ['width', '48'],
      ]);
      const text = skeleton(
        doc,
        [
          ['variant', 'text'],
          ['lines', '3'],
        ],
        profile(doc),
      );
      avatar.append(doc.createTextNode('AL'));
      avatar.loading = text.loading = values.loading === true;
      const row = doc.createElement('div');
      row.style.cssText =
        'display:grid;grid-template-columns:auto 1fr;gap:var(--war-space-md)';
      row.append(avatar, text);
      const note = readout(doc, `loading: ${text.loading}`);
      target.append(
        stack(
          doc,
          row,
          note,
          action(doc, 'Toggle Loading', () => {
            avatar.loading = text.loading = !text.loading;
            note.textContent = `loading: ${text.loading}`;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'circle'],
      ['width', '48'],
      ['loading', true],
    ]),
);
