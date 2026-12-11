import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F23',
  'Zoom, reflow and text spacing resilience',
  'The select reflows at 320 CSS px and tolerates WCAG text-spacing overrides.',
  {
    attributes: [['label', 'Zoom, reflow and text spacing resilience']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'Resize the preview to 320px and apply the text-spacing bookmarklet; nothing clips.'`,
  },
);
