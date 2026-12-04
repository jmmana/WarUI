import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F10',
    title: 'Test hooks and stable selectors',
    description: 'Exercise WarAvatar test hooks and stable selectors with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Test hooks and stable selectors', type: 'select', default: 'avatar-fixture', options: ['avatar-fixture', 'user-card-avatar'] }],
    render(target, values) {
      const selected = String(values.value ?? 'avatar-fixture');
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['test-id', selected], ...[]]);
      const line = status(target.ownerDocument, 'Test hooks and stable selectors: ' + selected);
      node.addEventListener('war-perf', (event) => { line.textContent = 'Render diagnostic: ' + JSON.stringify((event as CustomEvent).detail); });
      node.addEventListener('war-error', () => { line.textContent = 'The image failed safely; avatar fallback remains available.'; });
      target.append(node, line);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['test-id', 'avatar-fixture'], ...[]]),
);
