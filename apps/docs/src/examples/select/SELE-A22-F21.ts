import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F21',
  'Slot context API for header and footer',
  'A custom footer receives a live context with counts and actions.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    setup: (el) => {
      el.renderPanelFooter = (context: {
        counts: { selected: number; total: number };
        clearAll(): void;
      }) => {
        const button = el.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = 'Take the top 3';
        button.onclick = () => el.setValue(metrics.slice(0, 3));
        const info = el.ownerDocument.createElement('span');
        info.textContent = ` ${context.counts.selected} / ${context.counts.total}`;
        return [button, info];
      };
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
