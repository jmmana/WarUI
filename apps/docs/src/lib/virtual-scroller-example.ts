import type { WarVirtualScroller } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';
import { runVirtualScrollerSpec } from './virtual-scroller-harness.js';
import { virtualScrollerSpecById } from './virtual-scroller-specs.js';

const kit = defineKitExample<WarVirtualScroller>({
  tag: 'war-virtual-scroller',
  react: 'WarVirtualScroller',
  events: [
    'war-rangechange',
    'war-scroll',
    'war-measure',
    'war-anchoradjust',
    'war-scrollcomplete',
    'war-warning',
  ],
  prepare(scroller) {
    scroller.label = 'Items';
  },
  show: (scroller) => scroller.focus(),
  showLabel: 'Focus',
});

/** One live example, built from the spec table. */
export function virtualScrollerExample(id: string) {
  const spec = virtualScrollerSpecById(id);
  return kit(spec.id, spec.title, spec.description, {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, spec.props);
      await s.updateComplete;
      demo.button('Run check', async () => {
        const failure = await runVirtualScrollerSpec(spec, s, log);
        log(failure ? `failed: ${failure}` : `${spec.id} passed`);
      });
    },
    code: spec.code,
  });
}
