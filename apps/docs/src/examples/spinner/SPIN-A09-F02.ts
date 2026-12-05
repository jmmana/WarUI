import {
  action,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';
import type { WarSpinner } from '@warlockcode/warui';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F02',
    title: 'High-density multi-instance rendering (100+ concurrent spinners)',
    description:
      'Mounts 100+ concurrent `<war-spinner>` instances swiftly using shared Constructable Stylesheets (`adoptedStyleSheets`) and a lightweight Shadow DOM tree (< 10 nodes per standard ring).',
    expectedBehavior:
      'Mounting 100 spinners completes quickly with shared stylesheets, minimal Shadow DOM nodes, and clean teardown on removal.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const metrics = paragraph(doc, 'Click "Mount 100 Spinners" to run benchmark.');
      const grid = doc.createElement('div');
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(1.75rem, 1fr))';
      grid.style.gap = 'var(--war-space-2xs)';
      grid.style.maxBlockSize = '10rem';
      grid.style.overflow = 'auto';

      const mount100 = (): void => {
        grid.replaceChildren();
        const start = performance.now();
        const items: WarSpinner[] = [];
        for (let i = 0; i < 100; i += 1) {
          const el = liveSpinner(doc, [
            ['size', 'xs'],
            ['label', `Row ${i + 1}`],
          ]);
          items.push(el);
          grid.append(el);
        }
        void Promise.all(items.map((el) => el.updateComplete)).then(() => {
          const elapsed = (performance.now() - start).toFixed(2);
          const totalNodes = items.reduce(
            (sum, el) => sum + (el.shadowRoot?.querySelectorAll('*').length ?? 0),
            0,
          );
          const avgNodes = (totalNodes / items.length).toFixed(1);
          const sheets = items[0]?.shadowRoot?.adoptedStyleSheets?.length ?? 0;
          metrics.textContent = `Mounted ${items.length} spinners in ${elapsed} ms · Avg Shadow DOM nodes: ${avgNodes} · Shared adoptedStyleSheets: ${sheets}`;
        });
      };

      const clearAll = (): void => {
        grid.replaceChildren();
        metrics.textContent = 'Cleared all 100 spinners (0 active instances).';
      };

      const buttons = doc.createElement('div');
      buttons.style.display = 'flex';
      buttons.style.gap = 'var(--war-space-xs)';
      buttons.append(
        action(doc, 'Mount 100 Spinners', mount100),
        action(doc, 'Clear All', clearAll),
      );

      mount100();
      target.append(panel(doc, buttons, metrics, grid));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'xs'],
      ['label', 'Row loading'],
    ]),
);
