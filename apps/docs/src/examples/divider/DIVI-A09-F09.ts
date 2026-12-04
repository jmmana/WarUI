import {
  mountDivider,
  panel,
  reliabilityExample,
  slider,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F09',
  'Resize and container responsiveness',
  'Resize the container. The divider reports real size changes through one shared observer and switches to its compact layout below min-size.',
  'resizeMode / minSize',
  'Reflow keeps reading order: compact mode only hides the icon and action visually-first parts, never reorders content.',
  [
    slider('width', 'Width (px)', 400, 0, 800),
    slider('min', 'Min size (px)', 300, 0, 800),
  ],
  (target, { width, min }) => {
    const box = target.ownerDocument.createElement('div');
    box.style.width = `${Number(width)}px`;
    box.style.resize = 'horizontal';
    box.style.overflow = 'auto';
    box.style.border = '1px dashed currentColor';
    target.append(box);
    const view = mountDivider(box, {
      label: 'Resizable section',
      minSize: Number(min),
      action: 'Edit',
    });
    const output = panel(target, 'Size');
    view.addEventListener('war-divider-size', (event) => {
      const {
        width: w,
        height,
        compact,
      } = (
        event as CustomEvent<{
          width: number;
          height: number;
          compact: boolean;
        }>
      ).detail;
      output.value = `${Math.round(w)} x ${Math.round(height)}, compact: ${compact}`;
    });
  },
  '<war-divider label="Section" min-size="300" resize-mode="observe"></war-divider>',
);
