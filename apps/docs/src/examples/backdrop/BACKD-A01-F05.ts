import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F05',
    title: 'Scope to the page or a container',
    description:
      'Cover only a container (the card below) or the whole viewport. A static container is positioned automatically and restored when the backdrop hides.',
    expectedBehavior:
      'In container scope only the bordered card is dimmed; page scope dims the whole viewport for two seconds.',
    controls: [choice('scope', 'Scope', 'container', ['container', 'page'])],
    render(target, { scope }) {
      const demo = backdropDemo(target, [['open', true]]);
      if (scope !== 'page') return;
      demo.backdrop.container = undefined;
      demo.backdrop.setAttribute('z-index', '1000');
      demo.status.textContent = 'Page scope: closing in two seconds.';
      setTimeout(() => void demo.backdrop.hide(), 2000);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['container', '#card'],
    ]),
);
