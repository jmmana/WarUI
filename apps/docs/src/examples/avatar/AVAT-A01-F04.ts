import {
  BROKEN_PICTURE,
  avatar,
  avatarExample,
  avatarSource,
  check,
  eventLog,
  row,
  samplePicture,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F04',
    title: 'Load error handling',
    description:
      'A failed load switches to the fallback without showing a broken image and raises war-error. retry() loads again.',
    expectedBehavior:
      'With "Break URL" on, the initials appear and the log shows war-error; Retry loads the same URL again.',
    controls: [check('broken', 'Break URL', true)],
    render(target, { broken }) {
      const doc = target.ownerDocument;
      const src = broken === true ? BROKEN_PICTURE : samplePicture();
      const element = avatar(doc, '', [
        ['src', src],
        ['name', 'Ada Lovelace'],
      ]);
      const log = eventLog(doc, element, ['war-load', 'war-error']);
      const retry = doc.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Retry';
      retry.addEventListener('click', () => {
        (element as HTMLElement & { retry(): void }).retry();
      });
      target.append(row(doc, element, retry), log);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['src', 'https://example.com/missing.jpg'],
      ['name', 'Ada Lovelace'],
    ]),
);
