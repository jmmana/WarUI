import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F02',
    title: 'Large data sets',
    description: 'Exercise WarAvatar large data sets with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Large data sets', type: 'select', default: '24', options: ['8', '24', '64'] }],
    render(target, values) {
      const selected = String(values.value ?? '24');
      const group = target.ownerDocument.createElement('war-avatar-group');
      group.setAttribute('label', 'Sample members');
      for (let index = 0; index < Number(selected); index += 1) {
        group.append(avatar(target.ownerDocument, '', [['name', `Member ${index + 1}`]]));
      }
      target.append(group, status(target.ownerDocument, `Rendered ${selected} avatars. The group keeps each item keyboard and screen-reader accessible.`));
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['count', '24'], ...[]]),
);
