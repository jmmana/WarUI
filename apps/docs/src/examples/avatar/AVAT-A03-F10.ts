import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A03-F10',
    title: 'Presence updates in real time',
    description: 'Update a member presence state in response to a live event without recreating its avatar.',
    expectedBehavior: 'Activate the control to cycle presence states and observe the same avatar element update.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const person = avatar(doc, '', [['name', 'Ada Lovelace'], ['status', 'active']]);
      const states = ['active', 'pending', 'inactive'];
      let index = 0;
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Apply presence update';
      const message = status(doc, 'Presence: active');
      button.addEventListener('click', () => {
        index = (index + 1) % states.length;
        person.setAttribute('status', states[index]!);
        message.textContent = `Presence: ${states[index]}`;
      });
      target.append(person, button, message);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['status', 'active']]),
);
