import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A03-F07',
    title: 'Upload and change picture',
    description: 'Choose a local image to update the avatar without uploading it to a server.',
    expectedBehavior: 'Select an image file and see the avatar preview update immediately in this example.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const person = avatar(doc, '', [['name', 'Ada Lovelace'], ['alt', 'Selected profile picture']]);
      const label = doc.createElement('label');
      label.textContent = 'Choose a picture ';
      const input = doc.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      const message = status(doc, 'The selected image stays in this browser preview.');
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.addEventListener('load', () => {
          if (typeof reader.result === 'string') person.src = reader.result;
          message.textContent = `Previewing ${file.name}`;
        });
        reader.readAsDataURL(file);
      });
      label.append(input);
      target.append(person, label, message);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['alt', 'Selected profile picture']]),
);
