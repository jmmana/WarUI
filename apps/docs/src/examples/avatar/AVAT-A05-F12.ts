import {
  actionButton,
  avatar,
  avatarExample,
  avatarSource,
  panel,
  readout,
} from '../../lib/avatar-example.js';

const STATUSES = ['online', 'away', 'busy', 'offline'];

export default avatarExample(
  {
    featureId: 'AVAT-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'describeChanges() summarises in words what changed since the last request, and announces it in the polite live region. changeSummary reads the pending summary without resetting it.',
    expectedBehavior:
      'Press "Update", then "Describe changes": a short summary of the change appears and is spoken.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', 'Ana Lopez'],
        ['status', 'online'],
      ]) as HTMLElement & { describeChanges(): string };
      const summary = readout(doc, 'No summary requested yet.');
      let index = 0;
      const update = actionButton(doc, 'Update', () => {
        index = (index + 1) % STATUSES.length;
        element.setAttribute('status', STATUSES[index] as string);
      });
      const describe = actionButton(doc, 'Describe changes', () => {
        void (async () => {
          await (element as unknown as { updateComplete: Promise<boolean> })
            .updateComplete;
          summary.set(element.describeChanges());
        })();
      });
      target.append(panel(doc, element, update, describe, summary.element));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['status', 'online'],
    ]),
);
