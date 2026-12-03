import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  panel,
  readout,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A05-F01',
    title: 'Role and accessible name',
    description:
      'The avatar is an image with a computed name (label, then alt, then name) and a linked description of the image, initials and status. A missing name is reported in development.',
    expectedBehavior:
      'The readout shows the computed name and description; turning the label off shows that no name is computed.',
    controls: [check('label', 'Label', true)],
    async render(target, { label }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['initials', 'AL'],
        ['status', 'online'],
        ...(label === true
          ? ([['accessible-label', 'Ana Lopez, team lead']] as [
              string,
              string,
            ][])
          : []),
      ]);
      const out = readout(doc);
      target.append(panel(doc, element, out.element));
      await customElements.whenDefined('war-avatar');
      await (element as HTMLElement & { updateComplete: Promise<boolean> })
        .updateComplete;
      const api = element as HTMLElement & {
        accessibleName: string;
        describe(): string;
      };
      out.set(
        `Name: ${api.accessibleName || '(none: add a label, alt or name)'} · Description: ${api.describe()}`,
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['accessible-label', 'Ana Lopez, team lead'],
      ['initials', 'AL'],
      ['status', 'online'],
    ]),
);
