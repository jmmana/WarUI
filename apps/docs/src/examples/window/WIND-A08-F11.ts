import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F11',
  title: 'Scoped theming',
  description:
    'Tokens set on any ancestor apply to the windows inside it; the nearest wins.',
  expected: 'Two themed areas hold identical windows.',
  windows: [{ open: false }],
  setup: ({ stage }) => {
    for (const [radius, left] of [
      ['0', '0'],
      ['20px', '50%'],
    ]) {
      const area = stage.ownerDocument.createElement('section');
      area.style.cssText = `position:absolute;inset-block:0;inline-size:50%;left:${left};--war-window-radius:${radius}`;
      area.innerHTML =
        '<war-window open boundary="parent" heading="Scoped" width="200" height="140">Inherits from its area.</war-window>';
      stage.append(area);
    }
  },
});
