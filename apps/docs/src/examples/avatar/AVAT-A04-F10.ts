import { avatar, avatarExample, avatarSource, status } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A04-F10',
    title: 'Print and export as image',
    description:
      'Export the avatar fallback or loaded picture and its ring to a PNG blob at a requested pixel size. Cross-origin images that cannot be read by canvas report an export failure.',
    expectedBehavior:
      'Choose a size and activate Export PNG. A download link appears for the rendered avatar image.',
    controls: [
      { name: 'size', label: 'Image size (pixels)', type: 'number', default: 128, min: 16, max: 512 },
    ],
    render(target, { size }) {
      const doc = target.ownerDocument;
      const person = avatar(doc, '', [['name', 'Ada Lovelace'], ['ring', 'solid']]) as HTMLElement & { toImage(size?: number): Promise<Blob> };
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Export PNG';
      const message = status(doc, 'No export yet');
      let previousUrl: string | undefined;
      button.addEventListener('click', async () => {
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        try {
          const blob = await person.toImage(Number(size));
          previousUrl = URL.createObjectURL(blob);
          const link = doc.createElement('a');
          link.href = previousUrl;
          link.download = 'war-avatar.png';
          link.textContent = 'Download avatar image';
          message.replaceChildren(link);
        } catch {
          message.textContent = 'This avatar could not be exported';
        }
      });
      target.append(person, button, message);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['ring', 'solid']]),
);
