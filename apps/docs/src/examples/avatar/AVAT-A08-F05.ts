import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  readout,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A08-F05',
    title: 'Blazor wrapper',
    description:
      'Pass component parameters and handle a typed Blazor callback.',
    expectedBehavior:
      'The generated Razor wrapper exposes parameters and event callbacks.',
    controls: [check('enabled', 'Enable integration', true)],
    async render(target, { enabled }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', 'Alan Turing'],
        ['initials', 'AT'],
        ['interactive', 'true'],
      ]);
      const result = readout(doc, 'Waiting for interaction.');
      if (enabled !== true) element.setAttribute('disabled', '');
      element.addEventListener('war-activate', (event) => {
        const detail = (event as CustomEvent<{ name: string; source: string }>)
          .detail;
        result.set(
          'Activated ' +
            (detail.name || 'anonymous') +
            ' by ' +
            detail.source +
            '.',
        );
      });
      target.append(element, result.element);
      await customElements.whenDefined('war-avatar');
      await (element as HTMLElement & { updateComplete: Promise<boolean> })
        .updateComplete;
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Alan Turing'],
      ['initials', 'AT'],
      ['interactive', 'true'],
    ]),
);
