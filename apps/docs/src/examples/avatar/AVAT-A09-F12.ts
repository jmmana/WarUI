import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F12',
    title: 'Visual regression and diagnostics',
    description: 'Exercise WarAvatar visual regression and diagnostics with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Visual regression and diagnostics', type: 'select', default: 'true', options: ['true', 'false'] }],
    render(target, values) {
      const selected = String(values.value ?? 'true');
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['perf', selected], ['render-budget', '20']]);
      const line = status(target.ownerDocument, 'Visual regression and diagnostics: ' + selected);
      node.addEventListener('war-perf', (event) => { line.textContent = 'Render diagnostic: ' + JSON.stringify((event as CustomEvent).detail); });
      node.addEventListener('war-error', () => { line.textContent = 'The image failed safely; avatar fallback remains available.'; });
      target.append(node, line);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['perf', 'true'], ['render-budget', '20']]),
);
