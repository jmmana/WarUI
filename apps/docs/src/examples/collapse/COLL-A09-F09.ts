import {
  reliabilityExample,
  native,
  panel,
  slider,
} from '../../lib/collapse-reliability-example.js';

export default reliabilityExample(
  'COLL-A09-F09',
  'Resize and container responsiveness',
  'Resize the container. Below the minimum width the details are dropped. Hidden containers do no work.',
  [
    slider('width', 'Container width', 480, 0, 800),
    slider('min', 'Minimum width', 320, 0, 800),
  ],
  async (target, { width, min }) => {
    const box = target.ownerDocument.createElement('div');
    box.style.width = `${Number(width)}px`;
    box.style.maxWidth = '100%';
    target.append(box);
    const view = await native(box, 'Quarterly report');
    view.subtitle = 'Updated daily';
    view.minSize = Number(min);
    const output = panel(target, 'Layout');
    output.value = 'Waiting for size';
    view.addEventListener('war-resize', ({ detail }) => {
      output.value = `${Math.round(detail.width)} px wide, ${detail.compact ? 'compact' : 'full'} layout`;
    });
  },
  '<war-collapse label="Report" subtitle="Updated daily" min-size="320"></war-collapse>',
);
