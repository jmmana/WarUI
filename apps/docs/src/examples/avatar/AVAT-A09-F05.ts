import {
  avatar,
  avatarExample,
  avatarSource,
  status,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F05',
    title: 'Many instances on one page',
    description:
      'Exercise WarAvatar many instances on one page with repeatable controls and readable status output.',
    expectedBehavior:
      'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [
      {
        name: 'value',
        label: 'Many instances on one page',
        type: 'select',
        default: '24',
        options: ['8', '24', '64'],
      },
    ],
    render(target, values) {
      const selected = String(values.value ?? '24');
      const group = target.ownerDocument.createElement('war-avatar-group');
      group.setAttribute('label', 'Instance performance sample');
      group.setAttribute('layout', 'grid');
      group.setAttribute('max', '24');
      for (let index = 0; index < Number(selected); index += 1) {
        group.append(
          avatar(target.ownerDocument, '', [
            ['name', `User ${index + 1}`],
            ['size', 'xs'],
          ]),
        );
      }
      target.append(
        group,
        status(
          target.ownerDocument,
          `${selected} instances; excess items are summarized by the group.`,
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['label', 'Ada Lovelace'],
      ['subtitle', 'Reliability fixture'],
      ['count', '24'],
      ...[],
    ]),
);
