import { buttonMarkup } from '../../lib/button-markup-example.js';
import { buttonsIn } from '../../lib/button-demo-helpers.js';

export default buttonMarkup({
  featureId: 'BUTT-A11-F11',
  title: 'Virtualised Toolbar and Cell Compatibility',
  description:
    'Buttons mount and unmount in bulk without leaving timers or listeners.',
  expectedBehavior: 'Recycling 200 buttons leaves nothing pending.',
  markup: `<war-button>Recycle 200 buttons</war-button><div data-cells></div>`,
  setup(stage, log) {
    const [trigger] = buttonsIn(stage);
    const cells = stage.querySelector('[data-cells]');
    trigger?.addEventListener('click', () => {
      for (let i = 0; i < 200; i++) {
        const cell = stage.ownerDocument.createElement('war-button');
        cell.textContent = String(i);
        cells?.append(cell);
        cell.remove();
      }
      log(
        'Mounted and removed 200 buttons; DOM children: ' +
          String(cells?.childElementCount ?? 0),
      );
    });
  },
});
