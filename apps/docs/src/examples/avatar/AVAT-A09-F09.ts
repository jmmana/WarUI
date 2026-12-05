import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F09',
    title: 'Resize and container responsiveness',
    description: 'Exercise WarAvatar resize and container responsiveness with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Resize and container responsiveness', type: 'select', default: '100', options: ['40', '70', '100'] }],
    render(target, values) {
      const selected = String(values.value ?? '100');
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Resize the example container'], ...[]]);
      node.style.inlineSize = `${selected}%`;
      node.style.maxInlineSize = '100%';
      const line = status(target.ownerDocument, `Container width: ${selected}%`);
      node.addEventListener('war-perf', (event) => { line.textContent = 'Render diagnostic: ' + JSON.stringify((event as CustomEvent).detail); });
      node.addEventListener('war-error', () => { line.textContent = 'The image failed safely; avatar fallback remains available.'; });
      target.append(node, line);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['width', '100'], ...[]]),
);
