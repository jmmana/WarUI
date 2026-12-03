import { emptyStateExample } from '../../lib/empty-state-example.js';

const demo = emptyStateExample(
  'EMPT-A02-F09',
  'Sticky placement',
  'Scroll inside the demo to see the sticky block-start offset.',
  {
    name: 'sticky-offset',
    label: 'Top offset',
    type: 'number',
    default: 12,
    min: 0,
    max: 80,
  },
  { type: 'no-results', sticky: '' },
);

export default {
  ...demo,
  async render(
    target: HTMLElement,
    values: Readonly<Record<string, string | boolean | number>>,
  ) {
    const viewport = target.ownerDocument.createElement('div');
    viewport.style.cssText = 'overflow: auto; max-block-size: 16rem';
    target.append(viewport);
    await demo.render(viewport, values);
    const filler = target.ownerDocument.createElement('div');
    filler.style.minBlockSize = '28rem';
    viewport.append(filler);
  },
};
