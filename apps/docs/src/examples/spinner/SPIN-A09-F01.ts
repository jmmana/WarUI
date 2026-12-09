import {
  action,
  card,
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';
import type { WarSpinner } from '@warlockcode/warui';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F01',
    title: 'Zero-idle-CPU GPU-composited animations & hidden/inactive optimization',
    description:
      'Runs indicator motion strictly on GPU-composited transform and opacity rules, halts animation cycles immediately when `spinning="false"`, and pauses active timers automatically when `document.visibilityState === "hidden"`.',
    expectedBehavior:
      'Toggling `spinning="false"` halts indicator animation immediately with zero active timers and zero layout reflows.',
    controls: [check('spinning', 'Spinning', true)],
    render(target, { spinning }) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.style.display = 'flex';
      grid.style.flexWrap = 'wrap';
      grid.style.gap = 'var(--war-space-xs)';

      const spinners: WarSpinner[] = [];
      let burstActive = Boolean(spinning);
      const status = paragraph(doc, '');

      const sync = (): void => {
        const activeCount = spinners.filter(
          (el) => el.getAttribute('data-war-spinning') === 'true',
        ).length;
        const timers = spinners.reduce((sum, el) => sum + el.activeTimerCount, 0);
        status.textContent = `Active spinners: ${activeCount}/${spinners.length} · Active timers: ${timers} · Visibility: ${doc.visibilityState}`;
      };

      const mountCount = (count: number): void => {
        grid.replaceChildren();
        spinners.length = 0;
        for (let i = 0; i < count; i += 1) {
          const el = liveSpinner(doc, [
            ['size', 'sm'],
            ['label', `Card ${i + 1}`],
            ...(burstActive ? [] : ([['spinning', 'false']] as const)),
          ]);
          spinners.push(el);
          grid.append(el);
        }
        void Promise.all(spinners.map((el) => el.updateComplete)).then(sync);
      };

      mountCount(8);

      const controls = doc.createElement('div');
      controls.style.display = 'flex';
      controls.style.flexWrap = 'wrap';
      controls.style.gap = 'var(--war-space-xs)';
      controls.append(
        action(doc, 'Toggle 50 Spinners', () => {
          burstActive = !burstActive;
          mountCount(50);
        }),
        action(doc, 'Rapid Toggle Stress (10x)', () => {
          let step = 0;
          const id = setInterval(() => {
            burstActive = !burstActive;
            for (const el of spinners) el.spinning = burstActive;
            void Promise.all(spinners.map((el) => el.updateComplete)).then(sync);
            step += 1;
            if (step >= 10) clearInterval(id);
          }, 50);
        }),
      );

      target.append(panel(doc, controls, status, card(doc, grid)));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['spinning', 'false'],
      ['label', 'Dashboard card'],
    ]),
);
