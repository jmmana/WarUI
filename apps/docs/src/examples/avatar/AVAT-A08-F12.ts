import { avatar, avatarExample, avatarSource, check, readout } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A08-F12',
    title: 'Framework test driver',
    description: 'Read stable accessible state and dispatch deterministic user actions.',
    expectedBehavior: 'The test driver reports accessible state and activates the avatar through the keyboard.',
    controls: [check('enabled', 'Enable integration', true)],
    async render(target, { enabled }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [['name', 'Grace Hopper'], ['initials', 'GH'], ['interactive', 'true']]);
      const result = readout(doc, 'Waiting for interaction.');
      if (enabled !== true) element.setAttribute('disabled', '');
      element.addEventListener('war-activate', (event) => {
        const detail = (event as CustomEvent<{ name: string; source: string }>).detail;
        result.set('Activated ' + (detail.name || 'anonymous') + ' by ' + detail.source + '.');
      });
      target.append(element, result.element);
      await customElements.whenDefined('war-avatar');
      await (element as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete;
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Grace Hopper'], ['initials', 'GH'], ['interactive', 'true']]),
);
