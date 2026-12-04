import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A04-F09',
    title: 'Copy and share identity',
    description:
      'Expose a copy action for an identity value. Clipboard access is optional; the avatar emits a typed result and announces whether copying succeeded.',
    expectedBehavior:
      'Activate the copy button to copy the configured identity. The status line reports success or the unavailable clipboard case.',
    controls: [],
    render(target) {
      const person = avatar(target.ownerDocument, '', [
        ['name', 'Ada Lovelace'],
        ['value', 'ada-42'],
        ['copy-value', 'ada@example.test'],
      ]) as HTMLElement & { copyIdentity(): Promise<boolean> };
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = 'Copy identity';
      const message = status(target.ownerDocument, 'No copy action yet');
      person.addEventListener('war-copy', (event) => {
        const { copied } = (event as CustomEvent<{ copied: boolean }>).detail;
        message.textContent = copied ? 'Identity copied' : 'Clipboard unavailable';
      });
      button.addEventListener('click', () => void person.copyIdentity());
      target.append(person, button, message);
    },
  },
  (frame) => avatarSource(frame, '', [
    ['name', 'Ada Lovelace'],
    ['value', 'ada-42'],
    ['copy-value', 'ada@example.test'],
  ]),
);
