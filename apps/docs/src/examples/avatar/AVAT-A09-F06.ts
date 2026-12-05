import { avatar, avatarExample, avatarSource, samplePicture, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A09-F06',
    title: 'Lazy loading of features',
    description: 'Exercise WarAvatar lazy loading of features with repeatable controls and readable status output.',
    expectedBehavior: 'Change the control to observe the component state and its recovery or diagnostic output.',
    controls: [{ name: 'value', label: 'Lazy loading of features', type: 'select', default: 'true', options: ['true', 'false'] }],
    render(target, values) {
      const selected = String(values.value ?? 'true');
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['src', samplePicture('Ada')], ['lazy', selected], ...[]]);
      const line = status(target.ownerDocument, 'Lazy loading of features: ' + selected);
      node.addEventListener('war-perf', (event) => { line.textContent = 'Render diagnostic: ' + JSON.stringify((event as CustomEvent).detail); });
      node.addEventListener('war-error', () => { line.textContent = 'The image failed safely; avatar fallback remains available.'; });
      target.append(node, line);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Reliability fixture'], ['lazy', 'true'], ...[]]),
);
