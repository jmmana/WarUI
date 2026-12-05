import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  check,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F03',
    title: 'Incremental updates and animation',
    description:
      'Applies property changes incrementally via updateData() while reusing existing DOM nodes, supports disabling animation, and coalesces updates while paused.',
    expectedBehavior:
      'Pausing stops renders until resume() flushes the latest state in a single frame, and toggling animated disables indicator transitions.',
    controls: [
      check('animated', 'Animated', true),
      check('paused', 'Pause updates', false),
    ],
    async render(target, { animated, paused }) {
      const doc = target.ownerDocument;
      const group = groupOf(
        doc,
        ['Low', 'Medium', 'High'],
        [
          ['label', 'Priority'],
          ['mode', 'single'],
          ['indicator', 'slider'],
          ['value', 'Low'],
          ['animated', animated ? 'true' : 'false'],
        ],
      ) as WarButtonGroup;
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      target.append(group, out);
      await group.updateComplete;
      if (paused) {
        group.pause();
        group.value = 'Medium';
        group.value = 'High';
      } else {
        await group.updateData({ value: 'High' });
      }
      out.textContent = `paused: ${String(group.paused)} · animated: ${String(group.animated)} · selected: ${JSON.stringify(group.selectedValues)} · renders: ${group.perf.renders}`;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['Low', 'Medium', 'High'],
      [
        ['label', 'Priority'],
        ['mode', 'single'],
        ['indicator', 'slider'],
        ['animated', 'false'],
      ],
    ),
);
