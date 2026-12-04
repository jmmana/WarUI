import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F09',
  title: 'Resize and container responsiveness',
  description:
    'resize-mode="observe" tracks the container size through the shared ResizeObserver; "adapt" also drops detail (suffix, delta) when the container is narrower than min-size, without a layout read or flicker.',
  expectedBehavior: 'The suffix disappears below the minimum size.',
  controls: [
    {
      name: 'width',
      label: 'Container width (px)',
      type: 'number',
      default: 160,
      min: 40,
      max: 400,
    },
    {
      name: 'minSize',
      label: 'Min size (px)',
      type: 'number',
      default: 100,
      min: 0,
      max: 400,
    },
  ],
  apiName: 'resizeMode, minSize',
  label: '',
  attributes: (v) => [
    ['value', '42'],
    ['suffix', '%'],
    ['resize-mode', 'adapt'],
    ['min-size', String(v.minSize)],
  ],
  setup: async (el, v) => {
    el.style.display = 'inline-flex';
    const host = el.parentElement;
    if (host) host.style.inlineSize = `${String(v.width)}px`;
    await new Promise((resolve) => setTimeout(resolve, 50));
    await el.updateComplete;
  },
  readout: (el, v) => [
    `compact: ${String(el.getState().compact)}`,
    `suffix shown: ${String(Boolean(el.shadowRoot?.querySelector('[part="suffix"]')))}`,
  ],
  sourceAttributes: [
    ['value', '42'],
    ['suffix', '%'],
    ['resize-mode', 'adapt'],
    ['min-size', '100'],
  ],
});
