import { avatar, avatarExample, avatarSource, check, readout } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A08-F03',
    title: 'Angular wrapper',
    description: 'Bind Angular inputs and subscribe to the wrapper output.',
    expectedBehavior: 'The generated standalone wrapper maps inputs and outputs to the custom element.',
    controls: [check('enabled', 'Enable integration', true)],
    async render(target, { enabled }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [['name', 'Katherine Johnson'], ['initials', 'KJ'], ['interactive', 'true']]);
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
  (frame) => avatarSource(frame, '', [['name', 'Katherine Johnson'], ['initials', 'KJ'], ['interactive', 'true']]),
);
