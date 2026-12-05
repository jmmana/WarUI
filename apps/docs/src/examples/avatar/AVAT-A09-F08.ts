import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F08',
    title: 'Empty, loading and invalid data states',
    description: 'Exercise WarAvatar empty, loading and invalid data states with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Presence state', type: 'select', default: 'active', options: ['active', 'pending', 'error'] }],
    render(target, values) {
      const selected = String(values.value ?? 'active');
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['status', selected], ...[]]);
      const line = status(target.ownerDocument, 'Empty, loading and invalid data states: ' + selected);
      node.addEventListener('war-perf', (event) => { line.textContent = 'Render diagnostic: ' + JSON.stringify((event as CustomEvent).detail); });
      node.addEventListener('war-error', () => { line.textContent = 'The image failed safely; avatar fallback remains available.'; });
      target.append(node, line);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['status', 'active'], ...[]]),
);
