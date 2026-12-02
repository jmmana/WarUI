import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F10',
    title: 'Placeholder shapes for unknown users',
    description:
      'placeholder="silhouette" shows a neutral silhouette when there is no image or initials. The accessible name is the label attribute, or "Unknown user" when it is missing. Custom art goes in the placeholder slot. Unknown placeholder values are ignored.',
    expectedBehavior:
      'Choosing silhouette shows the neutral figure with its label; an unknown value shows an empty avatar.',
    controls: [choice('placeholder', 'Placeholder', 'silhouette', ['silhouette', 'unknown'])],
    render(target, { placeholder }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['label', 'Deleted user'],
            ['size', 'xl'],
            ['placeholder', String(placeholder)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['label', 'Deleted user'],
      ['placeholder', 'silhouette'],
    ]),
);
