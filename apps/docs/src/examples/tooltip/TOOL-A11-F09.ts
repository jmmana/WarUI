import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F09',
    title: 'Resize and container responsiveness',
    description:
      'One shared ResizeObserver watches the container. Equal sizes are ignored, bursts collapse into one frame and zero-size containers do nothing. Below min-size the bubble drops secondary detail.',
    expectedBehavior:
      'Change the container width. Under the minimum the icon, image and shortcut disappear without reordering the rest; the counters show skipped work.',
    controls: [
      numeric('width', 'Container width (px)', 400, 0, 800),
      numeric('min', 'min-size (px)', 240, 0, 800),
    ],
    render(target, { width, min }) {
      const { doc, button, tip, output } = demo(target);
      const box = doc.createElement('div');
      box.style.cssText = `width:${Number(width)}px;max-width:100%;border:1px dashed currentColor;padding:.5rem`;
      target.append(box);
      const tooltip = tip(
        button('Resize me'),
        {
          content: 'Layout adapts to its container.',
          title: 'Export',
          shortcut: 'Ctrl+E',
          icon: '*',
          open: true,
          resizeMode: 'container',
          minSize: Number(min),
        },
        box,
      );
      const info = output('');
      const timer = setInterval(() => {
        if (!tooltip.isConnected) return clearInterval(timer);
        const { resize } = tooltip.diagnostics();
        info.textContent = `Compact: ${tooltip.getState().compact}; observed ${resize.observed}, skipped ${resize.skipped}, hidden ${resize.hiddenSkips}`;
      }, 250);
    },
  },
  '<button type="button">Resize me</button>',
  [
    ['resize-mode', 'container'],
    ['min-size', '240'],
  ],
  '',
  '<div style="width:20rem">{tooltip}</div>',
);
