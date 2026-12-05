import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F04',
    title: 'Memory and cleanup',
    description: 'Exercise WarAvatar memory and cleanup with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Memory and cleanup', type: 'select', default: '10', options: ['1', '10', '50'] }],
    render(target, values) {
      const selected = String(values.value ?? '10');
      const host = target.ownerDocument.createElement('div');
      const line = status(target.ownerDocument, 'Mount and unmount to exercise cleanup.');
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = `Run ${selected} cycles`;
      button.addEventListener('click', () => {
        for (let index = 0; index < Number(selected); index += 1) {
          const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['tooltip', true]]);
          host.append(node);
          node.remove();
        }
        line.textContent = `Completed ${selected} mount and cleanup cycles.`;
      });
      target.append(button, host, line);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['cycles', '10'], ...[]]),
);
