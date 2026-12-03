import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  row,
  samplePicture,
  BROKEN_PICTURE,
} from '../../lib/avatar-example.js';

type DemoAvatar = HTMLElement & { refresh(): void };

export default avatarExample(
  {
    featureId: 'AVAT-A04-F12',
    title: 'Event and imperative API',
    description:
      'The avatar raises war-load, war-error, war-fallback, war-status-change and war-click with typed payloads, and exposes refresh() and retry(). Methods are safe before the element is mounted, and a throwing listener never blocks the others.',
    expectedBehavior:
      'Choosing "broken picture" logs war-error and war-status-change; "refresh" reloads the picture; clicking the avatar or pressing Enter or Space logs war-click.',
    controls: [choice('action', 'Action', 'good picture', ['good picture', 'broken picture', 'refresh'])],
    render(target, { action }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', 'Ada Lovelace'],
        ['src', action === 'broken picture' ? BROKEN_PICTURE : samplePicture()],
        ['interactive', true],
        ['placeholder-delay', '0'],
      ]) as DemoAvatar;
      const log = doc.createElement('ol');
      log.setAttribute('role', 'log');
      for (const name of [
        'war-load',
        'war-error',
        'war-fallback',
        'war-status-change',
        'war-click',
      ]) {
        element.addEventListener(name, (event) => {
          const item = doc.createElement('li');
          item.textContent = `${name} ${JSON.stringify((event as CustomEvent).detail)}`;
          log.prepend(item);
        });
      }
      target.append(row(doc, element), log);
      if (action === 'refresh') {
        element.addEventListener(
          'war-load',
          () => setTimeout(() => element.refresh(), 0),
          { once: true },
        );
      }
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['src', 'https://cdn.example.com/ada.jpg'],
      ['interactive', true],
    ]),
);
