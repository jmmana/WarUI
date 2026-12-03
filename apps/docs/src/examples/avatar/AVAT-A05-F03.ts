import {
  actionButton,
  avatar,
  avatarExample,
  avatarSource,
  panel,
  readout,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A05-F03',
    title: 'Focus management',
    description:
      'focus() lands on the avatar control, a disabled or non-interactive avatar takes no focus, and focus moves to the avatar itself instead of being lost when its control stops being focusable. The focus ring is always visible and there is no keyboard trap.',
    expectedBehavior:
      'Run an action: the tracker shows where focus lands after it.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', 'Ana Lopez'],
        ['interactive', true],
      ]) as HTMLElement & { disabled: boolean };
      const tracker = readout(doc, 'Focus: nowhere');
      const where = (): string => {
        const active = doc.activeElement;
        if (active === element)
          return element.shadowRoot?.activeElement
            ? 'the avatar button'
            : 'the avatar (host)';
        return active ? `<${active.localName}>` : 'nowhere';
      };
      const report = (action: string) => () => {
        void Promise.resolve().then(() =>
          setTimeout(() => tracker.set(`After "${action}": ${where()}`), 0),
        );
      };
      const focus = actionButton(doc, 'Focus avatar', () => {
        (element as HTMLElement).focus();
        report('Focus avatar')();
      });
      const disable = actionButton(doc, 'Disable while focused', () => {
        (element as HTMLElement).focus();
        element.disabled = true;
        report('Disable while focused')();
      });
      const enable = actionButton(doc, 'Enable', () => {
        element.disabled = false;
        report('Enable')();
      });
      target.append(
        panel(doc, element, focus, disable, enable, tracker.element),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['interactive', true],
    ]),
);
