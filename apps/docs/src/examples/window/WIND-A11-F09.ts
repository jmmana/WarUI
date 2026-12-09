import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F09',
  title: 'Container responsiveness',
  description: 'The window follows its container and drops detail when narrow.',
  expected: 'Shrink the stage or the window: the subtitle hides.',
  windows: [
    { subtitle: 'Hidden when narrow', resizable: true, width: '320', x: '200' },
  ],
  setup: ({ stage, button }) => {
    button('Narrow stage', () => {
      stage.style.inlineSize = '260px';
    });
    button('Wide stage', () => {
      stage.style.inlineSize = '100%';
    });
    button('Narrow window', () =>
      stage.querySelector('war-window')?.resizeTo(200, 180),
    );
  },
});
