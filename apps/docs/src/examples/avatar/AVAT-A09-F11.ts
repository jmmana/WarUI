import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F11',
    title: 'Deterministic output and fake time',
    description: 'Exercise WarAvatar deterministic output and fake time with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Deterministic output and fake time', type: 'select', default: '2024-01-02T03:04:05Z', options: ['2024-01-02T03:04:05Z', '2024-01-02T03:05:05Z'] }],
    render(target, values) {
      const selected = String(values.value ?? '2024-01-02T03:04:05Z');
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['tooltip', true], ['last-seen', selected], ...[]]);
      const line = status(target.ownerDocument, 'Deterministic output and fake time: ' + selected);
      node.addEventListener('war-perf', (event) => { line.textContent = 'Render diagnostic: ' + JSON.stringify((event as CustomEvent).detail); });
      node.addEventListener('war-error', () => { line.textContent = 'The image failed safely; avatar fallback remains available.'; });
      target.append(node, line);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['tooltip', true], ['last-seen', '2024-01-02T03:04:05Z'], ...[]]),
);
